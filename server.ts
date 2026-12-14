import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import { createServer as createHttpServer } from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Lazily instantiated so container startup on PORT succeeds even before API keys are read.
// speechMetadata and speechConfig require v1beta on @google/genai >= 3.0.0.
let ttsAiClient: GoogleGenAI | null = null;
function getTtsClient(): GoogleGenAI {
  if (!ttsAiClient) {
    ttsAiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return ttsAiClient;
}

type VoiceGender = 'female' | 'male';

const VOICE_PROFILES: Record<VoiceGender, { voiceName: string; style: string }> = {
  female: {
    voiceName: 'Kore',
    style:
      'Warm, natural, encouraging female secondary mathematics tutor speaking clearly with natural phrasing and conversational pacing.',
  },
  male: {
    voiceName: 'Charon',
    style:
      'Calm, natural, engaging male secondary mathematics tutor speaking clearly with steady, friendly conversational pacing.',
  },
};

// Bounded in-memory LRU cache so repeated narration requests play instantly
const MAX_CACHE_ENTRIES = 120;
const ttsCache = new Map<string, string>();

function getCachedAudio(key: string): string | undefined {
  const hit = ttsCache.get(key);
  if (!hit) return undefined;
  ttsCache.delete(key);
  ttsCache.set(key, hit);
  return hit;
}

function setCachedAudio(key: string, base64Wav: string) {
  if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) ttsCache.delete(oldestKey);
  }
  ttsCache.set(key, base64Wav);
}

async function generateSpeechWithRetry(text: string, gender: VoiceGender): Promise<string> {
  const profile = VOICE_PROFILES[gender];
  let lastError: unknown;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await getTtsClient().models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: {
                  style: profile.style,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: profile.voiceName,
              },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        throw new Error('Speech service returned an empty audio payload.');
      }
      return base64Audio;
    } catch (err) {
      lastError = err;
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: unknown }).status)
          : 0;
      const retryable = status === 429 || status >= 500 || status === 0;
      if (attempt === 0 && retryable) {
        await new Promise((r) => setTimeout(r, 450));
        continue;
      }
      break;
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  const httpServer = createHttpServer(app);
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/tts', async (req: Request, res: Response) => {
    const rawText = req.body?.text;
    const rawGender = req.body?.gender;

    if (typeof rawText !== 'string' || !rawText.trim()) {
      res.status(400).json({ error: 'Narration text is required.' });
      return;
    }

    const gender: VoiceGender = rawGender === 'male' ? 'male' : 'female';
    if (rawGender !== undefined && rawGender !== 'female' && rawGender !== 'male') {
      res.status(400).json({ error: 'Voice gender must be "female" or "male".' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Natural voice narration requires a configured Gemini API key on the server.',
      });
      return;
    }

    const cleanText = rawText.replace(/\s+/g, ' ').trim().slice(0, 1500);
    const cacheKey = `${gender}:${cleanText}`;
    const cached = getCachedAudio(cacheKey);
    if (cached) {
      res.json({
        audioBase64: cached,
        mimeType: 'audio/wav',
        voiceName: VOICE_PROFILES[gender].voiceName,
        cached: true,
      });
      return;
    }

    try {
      const audioBase64 = await generateSpeechWithRetry(cleanText, gender);
      setCachedAudio(cacheKey, audioBase64);
      res.json({
        audioBase64,
        mimeType: 'audio/wav',
        voiceName: VOICE_PROFILES[gender].voiceName,
        cached: false,
      });
    } catch (err) {
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: unknown }).status)
          : 500;
      const msg =
        status === 429
          ? 'Voice service is busy right now. Please try again in a moment.'
          : status === 403 || status === 400
            ? 'Unable to generate speech with the current API key configuration.'
            : 'Unable to generate natural voice audio right now.';
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: msg });
    }
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server: httpServer },
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Study Guide server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
