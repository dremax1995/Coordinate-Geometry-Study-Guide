import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import { getAllNarrationEntries, NarrationEntry } from '../src/data/narrationCatalog';

type VoiceGender = 'female' | 'male';

const OUT_ROOT = path.resolve(process.cwd(), 'public/voices');
const MANIFEST_TS_PATH = path.resolve(process.cwd(), 'src/data/voicePackManifest.ts');

async function generateClipMp3(
  ai: GoogleGenAI,
  entry: NarrationEntry,
  gender: VoiceGender,
  outMp3Path: string
) {
  const voiceName = gender === 'female' ? 'Kore' : 'Charon';
  const styleHint =
    gender === 'female'
      ? 'Warm, natural, clear female mathematics tutor.'
      : 'Calm, natural, clear male mathematics tutor.';

  const tmpWav = `/tmp/${gender}_${entry.id}.wav`;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const res = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: entry.cleanText,
                speechMetadata: { style: styleHint },
              },
            ],
          },
        ],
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
        throw new Error(`Empty audio returned for ${gender}/${entry.id}`);
      }
      fs.writeFileSync(tmpWav, Buffer.from(data, 'base64'));
      execFileSync('ffmpeg', [
        '-y',
        '-loglevel',
        'error',
        '-i',
        tmpWav,
        '-ac',
        '1',
        '-ar',
        '24000',
        '-c:a',
        'libmp3lame',
        '-b:a',
        '40k',
        outMp3Path,
      ]);
      fs.rmSync(tmpWav, { force: true });
      return;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (attempt < 4) {
        const waitMs = 3000 * (attempt + 1);
        console.warn(`Retry ${attempt + 1} for ${gender}/${entry.id}: ${msg.slice(0, 120)}`);
        await new Promise((r) => setTimeout(r, waitMs));
        continue;
      }
      throw err;
    }
  }
}

function buildPacksAndManifest(entries: NarrationEntry[]) {
  const tuples: Record<VoiceGender, Array<[string, number, number]>> = {
    female: [],
    male: [],
  };
  const totals: Record<VoiceGender, number> = { female: 0, male: 0 };

  for (const gender of ['female', 'male'] as VoiceGender[]) {
    const chunks: Buffer[] = [];
    let offset = 0;
    for (const entry of entries) {
      const filePath = path.join(OUT_ROOT, gender, `${entry.id}.mp3`);
      if (!fs.existsSync(filePath)) {
        throw new Error(`Missing ${filePath}`);
      }
      const buf = fs.readFileSync(filePath);
      chunks.push(buf);
      tuples[gender].push([entry.id, offset, buf.length]);
      offset += buf.length;
    }
    fs.writeFileSync(path.join(OUT_ROOT, `${gender}.bin`), Buffer.concat(chunks));
    totals[gender] = offset;
  }

  const formatTuples = (items: Array<[string, number, number]>) =>
    items.map(([id, offset, bytes]) => `  ["${id}", ${offset}, ${bytes}],`).join('\n');

  const manifestTs = `// Auto-generated index for single-file voice packs (public/voices/female.bin & male.bin)
import type { VoicePackClip, VoicePackManifest } from "../utils/offlineVoicePack";

type ClipTuple = readonly [id: string, offset: number, bytes: number];

const FEMALE_CLIPS: readonly ClipTuple[] = [
${formatTuples(tuples.female)}
];

const MALE_CLIPS: readonly ClipTuple[] = [
${formatTuples(tuples.male)}
];

function hydrate(gender: "female" | "male", items: readonly ClipTuple[]): VoicePackClip[] {
  return items.map(([id, offset, bytes]) => ({
    id,
    url: \`/voices/\${gender}/\${id}.mp3\`,
    offset,
    bytes,
  }));
}

export const VOICE_PACK_MANIFEST: VoicePackManifest = {
  version: 1,
  generatedAt: "${new Date().toISOString()}",
  clipCount: ${entries.length},
  voices: {
    female: {
      voiceName: "Kore",
      bundleUrl: "/voices/female.bin",
      totalBytes: ${totals.female},
      clips: hydrate("female", FEMALE_CLIPS),
    },
    male: {
      voiceName: "Charon",
      bundleUrl: "/voices/male.bin",
      totalBytes: ${totals.male},
      clips: hydrate("male", MALE_CLIPS),
    },
  },
};
`;

  fs.writeFileSync(MANIFEST_TS_PATH, manifestTs, 'utf8');
  console.log(
    `Packs & manifest written! Female: ${(totals.female / (1024 * 1024)).toFixed(2)} MB, Male: ${(totals.male / (1024 * 1024)).toFixed(2)} MB`
  );
}

async function main() {
  const entries = getAllNarrationEntries();
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, apiVersion: 'v1beta' });

  for (const gender of ['female', 'male'] as VoiceGender[]) {
    const outDir = path.join(OUT_ROOT, gender);
    fs.mkdirSync(outDir, { recursive: true });
    for (const entry of entries) {
      const outMp3 = path.join(outDir, `${entry.id}.mp3`);
      if (!fs.existsSync(outMp3) || fs.statSync(outMp3).size < 1000) {
        await generateClipMp3(ai, entry, gender, outMp3);
      }
    }
  }

  buildPacksAndManifest(entries);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
