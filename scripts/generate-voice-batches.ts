import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import { getAllNarrationEntries, NarrationEntry } from '../src/data/narrationCatalog';

type VoiceGender = 'female' | 'male';

const OUT_ROOT = path.resolve(process.cwd(), 'public/voices');

interface SilenceSpan {
  start: number;
  end: number;
  dur: number;
}

function getWavDurationSec(wavPath: string): number {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', wavPath],
    { encoding: 'utf8' }
  );
  return parseFloat(out.trim());
}

function detectSilences(wavPath: string, minDur = 0.28): SilenceSpan[] {
  const stderr = execFileSync(
    'sh',
    ['-c', `ffmpeg -i "${wavPath}" -af "silencedetect=noise=-35dB:d=${minDur}" -f null - 2>&1 || true`],
    { encoding: 'utf8' }
  );

  const spans: SilenceSpan[] = [];
  let curStart: number | null = null;
  for (const line of stderr.split('\n')) {
    const startMatch = line.match(/silence_start:\s*([0-9.]+)/);
    if (startMatch) {
      curStart = parseFloat(startMatch[1]);
    }
    const endMatch = line.match(/silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)/);
    if (endMatch && curStart !== null) {
      spans.push({
        start: curStart,
        end: parseFloat(endMatch[1]),
        dur: parseFloat(endMatch[2]),
      });
      curStart = null;
    }
  }
  return spans;
}

function splitBatchWav(wavPath: string, batch: NarrationEntry[], gender: VoiceGender) {
  const totalDur = getWavDurationSec(wavPath);
  const N = batch.length;
  const cands = detectSilences(wavPath, 0.28).filter(
    (s) => s.start > 0.45 && s.end < totalDur - 0.35
  );
  const M = cands.length;
  if (M < N - 1) {
    throw new Error(`Too few silence candidates in ${wavPath}: found ${M}, need ${N - 1}`);
  }

  const weights = batch.map(
    (e) => e.cleanText.length + (e.cleanText.match(/[.,!]/g)?.length || 0) * 6
  );
  const sumW = weights.reduce((a, b) => a + b, 0);

  const INF = 1e12;
  const dp = Array.from({ length: N }, () => new Float64Array(M).fill(INF));
  const prev = Array.from({ length: N }, () => new Int32Array(M).fill(-1));

  for (let j = 0; j < M; j += 1) {
    const segDur = cands[j].start;
    const expDur = (weights[0] / sumW) * totalDur;
    const ratioErr = Math.abs(segDur - expDur) / Math.max(1.4, expDur);
    dp[1][j] = ratioErr * ratioErr * 10 - Math.min(1.5, cands[j].dur) * 3;
  }

  for (let i = 2; i < N; i += 1) {
    const expDur = (weights[i - 1] / sumW) * totalDur;
    for (let j = i - 1; j < M; j += 1) {
      for (let p = i - 2; p < j; p += 1) {
        const segDur = cands[j].start - cands[p].end;
        if (segDur < 0.7) continue;
        const ratioErr = Math.abs(segDur - expDur) / Math.max(1.4, expDur);
        const cost = dp[i - 1][p] + ratioErr * ratioErr * 10 - Math.min(1.5, cands[j].dur) * 3;
        if (cost < dp[i][j]) {
          dp[i][j] = cost;
          prev[i][j] = p;
        }
      }
    }
  }

  const lastExp = (weights[N - 1] / sumW) * totalDur;
  let bestJ = -1;
  let bestCost = INF;
  for (let j = N - 2; j < M; j += 1) {
    const segDur = totalDur - cands[j].end;
    if (segDur < 0.7) continue;
    const ratioErr = Math.abs(segDur - lastExp) / Math.max(1.4, lastExp);
    const totalCost = dp[N - 1][j] + ratioErr * ratioErr * 10;
    if (totalCost < bestCost) {
      bestCost = totalCost;
      bestJ = j;
    }
  }

  if (bestJ < 0) {
    throw new Error(`DP failed to align ${wavPath}`);
  }

  const idxs = new Array<number>(N - 1);
  let curJ = bestJ;
  for (let i = N - 1; i >= 1; i -= 1) {
    idxs[i - 1] = curJ;
    curJ = prev[i][curJ];
  }

  const outDir = path.join(OUT_ROOT, gender);
  fs.mkdirSync(outDir, { recursive: true });

  const wpsList: number[] = [];
  for (let i = 0; i < N; i += 1) {
    const segStart = i === 0 ? 0 : Math.max(0, cands[idxs[i - 1]].end - 0.08);
    const segEnd = i === N - 1 ? totalDur : Math.min(totalDur, cands[idxs[i]].start + 0.08);
    const dur = Math.max(0.4, segEnd - segStart);
    const words = batch[i].cleanText.split(/\s+/).length;
    wpsList.push(words / dur);
    const outMp3 = path.join(outDir, `${batch[i].id}.mp3`);

    execFileSync('ffmpeg', [
      '-y',
      '-loglevel',
      'error',
      '-ss',
      segStart.toFixed(3),
      '-t',
      dur.toFixed(3),
      '-i',
      wavPath,
      '-ac',
      '1',
      '-ar',
      '24000',
      '-c:a',
      'libmp3lame',
      '-b:a',
      '40k',
      outMp3,
    ]);
  }

  const minWps = Math.min(...wpsList);
  const maxWps = Math.max(...wpsList);
  console.log(
    `[${gender}] ${path.basename(wavPath)}: ${N} clips, total=${totalDur.toFixed(1)}s, wpsRange=${minWps.toFixed(2)}..${maxWps.toFixed(2)}`
  );
}

async function generateBatchWav(
  ai: GoogleGenAI,
  batch: NarrationEntry[],
  gender: VoiceGender,
  outWavPath: string
) {
  const voiceName = gender === 'female' ? 'Kore' : 'Charon';
  const styleHint =
    gender === 'female'
      ? 'Warm, natural, clear female mathematics tutor. Pause silently for two seconds after finishing this line.'
      : 'Calm, natural, clear male mathematics tutor. Pause silently for two seconds after finishing this line.';

  const parts = batch.map((e) => ({
    text: e.cleanText,
    speechMetadata: { style: styleHint },
  }));

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const res = await ai.models.generateContent({
        model: 'gemini-3.8-flash-tts',
        contents: [{ role: 'user', parts }],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const data = res.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!data) {
        throw new Error(`Empty audio returned for ${gender} batch`);
      }
      fs.writeFileSync(outWavPath, Buffer.from(data, 'base64'));
      return;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (attempt < 4) {
        const waitMs = 4000 * (attempt + 1);
        console.warn(`Retry ${attempt + 1} for ${path.basename(outWavPath)} after error: ${msg.slice(0, 120)}`);
        await new Promise((r) => setTimeout(r, waitMs));
        continue;
      }
      throw err;
    }
  }
}

function buildManifest(entries: NarrationEntry[]) {
  const manifest = {
    version: 1,
    generatedAt: new Date().toISOString(),
    clipCount: entries.length,
    voices: {
      female: {
        voiceName: 'Kore',
        totalBytes: 0,
        clips: [] as Array<{ id: string; url: string; bytes: number }>,
      },
      male: {
        voiceName: 'Charon',
        totalBytes: 0,
        clips: [] as Array<{ id: string; url: string; bytes: number }>,
      },
    },
  };

  for (const gender of ['female', 'male'] as VoiceGender[]) {
    let total = 0;
    const clips: Array<{ id: string; url: string; bytes: number }> = [];
    for (const entry of entries) {
      const filePath = path.join(OUT_ROOT, gender, `${entry.id}.mp3`);
      if (!fs.existsSync(filePath)) {
        throw new Error(`Missing ${filePath}`);
      }
      const bytes = fs.statSync(filePath).size;
      total += bytes;
      clips.push({
        id: entry.id,
        url: `/voices/${gender}/${entry.id}.mp3`,
        bytes,
      });
    }
    manifest.voices[gender].totalBytes = total;
    manifest.voices[gender].clips = clips;
  }

  fs.writeFileSync(path.join(OUT_ROOT, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(
    `Manifest written! Female: ${(manifest.voices.female.totalBytes / (1024 * 1024)).toFixed(2)} MB, Male: ${(manifest.voices.male.totalBytes / (1024 * 1024)).toFixed(2)} MB`
  );
}

async function main() {
  const entries = getAllNarrationEntries();
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, apiVersion: 'v1beta' });

  const femaleBatches: Array<{ wav: string; items: NarrationEntry[] }> = [
    { wav: '/tmp/batch0.wav', items: entries.slice(0, 6) },
    { wav: '/tmp/batch_f_1.wav', items: entries.slice(6, 25) },
    { wav: '/tmp/batch_f_2.wav', items: entries.slice(25, 44) },
    { wav: '/tmp/batch_f_3.wav', items: entries.slice(44, 63) },
  ];

  const maleBatches: Array<{ wav: string; items: NarrationEntry[] }> = [
    { wav: '/tmp/batch_m_0.wav', items: entries.slice(0, 16) },
    { wav: '/tmp/batch_m_1.wav', items: entries.slice(16, 32) },
    { wav: '/tmp/batch_m_2.wav', items: entries.slice(32, 48) },
    { wav: '/tmp/batch_m_3.wav', items: entries.slice(48, 63) },
  ];

  for (const b of femaleBatches) {
    if (!fs.existsSync(b.wav)) {
      await generateBatchWav(ai, b.items, 'female', b.wav);
    }
    splitBatchWav(b.wav, b.items, 'female');
  }

  for (const b of maleBatches) {
    if (!fs.existsSync(b.wav)) {
      await generateBatchWav(ai, b.items, 'male', b.wav);
    }
    splitBatchWav(b.wav, b.items, 'male');
  }

  buildManifest(entries);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
