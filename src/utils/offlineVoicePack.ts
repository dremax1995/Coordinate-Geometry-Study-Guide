import { hashSpeechKey } from './speechText';
import type { VoiceGender } from './audioEngine';
import { VOICE_PACK_MANIFEST } from '../data/voicePackManifest';

export const OFFLINE_VOICE_CACHE = 'csec-offline-voices-v2';
export const OFFLINE_VOICE_PROMPT_DISMISSED_KEY = 'csec_offline_voice_prompt_dismissed_v1';
export const BASE_APP_BYTES = 2_750_000;

export interface VoicePackClip {
  id: string;
  url: string;
  offset: number;
  bytes: number;
}

export interface VoicePackGenderInfo {
  voiceName: string;
  bundleUrl: string;
  totalBytes: number;
  clips: VoicePackClip[];
}

export interface VoicePackManifest {
  version: number;
  generatedAt: string;
  clipCount: number;
  voices: Record<VoiceGender, VoicePackGenderInfo>;
}

export interface DownloadedVoiceState {
  femaleDownloaded: boolean;
  maleDownloaded: boolean;
  femaleCachedCount: number;
  maleCachedCount: number;
  totalClipCount: number;
  cachedBytes: number;
}

export interface VoiceDownloadProgress {
  completed: number;
  total: number;
  bytesDownloaded: number;
  totalBytes: number;
}

export function getBaseUrl(overrideBase?: string): string {
  if (typeof overrideBase === 'string' && overrideBase.length > 0) {
    let b = overrideBase.trim();
    if (!b.startsWith('/')) b = `/${b}`;
    return b.endsWith('/') ? b : `${b}/`;
  }
  try {
    const env = (import.meta as unknown as { env?: { BASE_URL?: string } }).env;
    if (env && typeof env.BASE_URL === 'string' && env.BASE_URL.length > 0) {
      let b = env.BASE_URL.trim();
      if (!b.startsWith('/')) b = `/${b}`;
      return b.endsWith('/') ? b : `${b}/`;
    }
  } catch {
    // Node test runner without Vite env
  }
  return '/';
}

export function resolveAppAssetPath(assetPath: string, overrideBase?: string): string {
  const base = getBaseUrl(overrideBase);
  if (base !== '/' && assetPath.startsWith(base)) {
    return assetPath;
  }
  const stripped = assetPath.startsWith('/') ? assetPath.slice(1) : assetPath;
  return `${base}${stripped}`;
}

export function formatSizeMb(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  if (mb < 0.1) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${mb.toFixed(1)} MB`;
}

export function buildVoiceClipUrl(
  gender: VoiceGender,
  cleanText: string,
  overrideBase?: string
): string {
  const id = hashSpeechKey(cleanText);
  return resolveAppAssetPath(`/voices/${gender}/${id}.mp3`, overrideBase);
}

export async function loadVoiceManifest(): Promise<VoicePackManifest> {
  return VOICE_PACK_MANIFEST;
}

export async function getDownloadedVoiceState(
  manifest: VoicePackManifest | null
): Promise<DownloadedVoiceState> {
  const totalClipCount = manifest?.clipCount ?? 0;
  if (typeof window === 'undefined' || !('caches' in window) || !manifest) {
    return {
      femaleDownloaded: false,
      maleDownloaded: false,
      femaleCachedCount: 0,
      maleCachedCount: 0,
      totalClipCount,
      cachedBytes: 0,
    };
  }

  try {
    const cache = await caches.open(OFFLINE_VOICE_CACHE);
    const keys = await cache.keys();
    const cachedPaths = new Set(
      keys.map((req) => {
        try {
          return new URL(req.url).pathname;
        } catch {
          return req.url;
        }
      })
    );

    let femaleCachedCount = 0;
    let maleCachedCount = 0;
    let cachedBytes = 0;

    for (const clip of manifest.voices.female.clips) {
      if (cachedPaths.has(resolveAppAssetPath(clip.url))) {
        femaleCachedCount += 1;
        cachedBytes += clip.bytes;
      }
    }
    for (const clip of manifest.voices.male.clips) {
      if (cachedPaths.has(resolveAppAssetPath(clip.url))) {
        maleCachedCount += 1;
        cachedBytes += clip.bytes;
      }
    }

    return {
      femaleDownloaded: totalClipCount > 0 && femaleCachedCount >= totalClipCount,
      maleDownloaded: totalClipCount > 0 && maleCachedCount >= totalClipCount,
      femaleCachedCount,
      maleCachedCount,
      totalClipCount,
      cachedBytes,
    };
  } catch {
    return {
      femaleDownloaded: false,
      maleDownloaded: false,
      femaleCachedCount: 0,
      maleCachedCount: 0,
      totalClipCount,
      cachedBytes: 0,
    };
  }
}

export async function getCachedVoiceBlobUrl(
  gender: VoiceGender,
  cleanText: string
): Promise<string | null> {
  if (typeof window === 'undefined' || !('caches' in window)) return null;
  try {
    const url = buildVoiceClipUrl(gender, cleanText);
    const cache = await caches.open(OFFLINE_VOICE_CACHE);
    const match = await cache.match(url);
    if (!match || !match.ok) return null;
    const blob = await match.blob();
    if (blob.size < 64) return null;
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

export async function fetchStaticVoiceBlobUrl(
  gender: VoiceGender,
  cleanText: string,
  signal?: AbortSignal
): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  const id = hashSpeechKey(cleanText);
  const voiceInfo = VOICE_PACK_MANIFEST.voices[gender];
  const clip = voiceInfo.clips.find((c) => c.id === id);
  if (!clip) return null;

  try {
    const bundleUrl = resolveAppAssetPath(voiceInfo.bundleUrl);
    const endByte = clip.offset + clip.bytes - 1;
    const res = await fetch(bundleUrl, {
      headers: { Range: `bytes=${clip.offset}-${endByte}` },
      signal,
    });
    if (!res.ok) return null;

    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (ct.includes('text/html')) {
      return null;
    }

    const buf = await res.arrayBuffer();
    let slice: ArrayBuffer;
    if (res.status === 206 || buf.byteLength === clip.bytes) {
      slice = buf;
    } else if (buf.byteLength >= clip.offset + clip.bytes) {
      slice = buf.slice(clip.offset, clip.offset + clip.bytes);
    } else {
      return null;
    }

    const blob = new Blob([slice], { type: 'audio/mpeg' });
    if (blob.size < 64) return null;
    return URL.createObjectURL(blob);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    return null;
  }
}

async function fetchBundleWithProgress(
  url: string,
  expectedBytes: number,
  onChunk: (loadedBytes: number) => void,
  signal?: AbortSignal
): Promise<Uint8Array> {
  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`Could not download voice pack (${res.status}).`);
  }
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  if (ct.includes('text/html')) {
    throw new Error('Voice pack audio bundle was not found on the server.');
  }

  if (!res.body) {
    const ab = await res.arrayBuffer();
    onChunk(ab.byteLength);
    return new Uint8Array(ab);
  }

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;

  while (true) {
    if (signal?.aborted) {
      await reader.cancel().catch(() => {});
      throw new DOMException('Download cancelled', 'AbortError');
    }
    const { done, value } = await reader.read();
    if (done) break;
    if (value && value.byteLength > 0) {
      chunks.push(value);
      received += value.byteLength;
      onChunk(Math.min(expectedBytes, received));
    }
  }

  const combined = new Uint8Array(received);
  let pos = 0;
  for (const c of chunks) {
    combined.set(c, pos);
    pos += c.byteLength;
  }
  return combined;
}

export async function downloadOfflineVoices(
  genders: VoiceGender[],
  manifest: VoicePackManifest,
  onProgress?: (progress: VoiceDownloadProgress) => void,
  signal?: AbortSignal
): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) {
    throw new Error('Offline browser storage is not available in this browser.');
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new Error('Connect to the internet to download the offline voice pack.');
  }

  const cache = await caches.open(OFFLINE_VOICE_CACHE);
  const totalClips = genders.reduce((acc, g) => acc + manifest.voices[g].clips.length, 0);
  const totalBytes = genders.reduce((acc, g) => acc + manifest.voices[g].totalBytes, 0);

  let baseBytesLoaded = 0;
  let completedClips = 0;

  onProgress?.({ completed: 0, total: totalClips, bytesDownloaded: 0, totalBytes });

  for (const gender of genders) {
    if (signal?.aborted) {
      throw new DOMException('Download cancelled', 'AbortError');
    }
    const genderInfo = manifest.voices[gender];
    const bundleUrl = resolveAppAssetPath(genderInfo.bundleUrl);

    const bundleBytes = await fetchBundleWithProgress(
      bundleUrl,
      genderInfo.totalBytes,
      (loaded) => {
        const bytesSoFar = Math.min(totalBytes, baseBytesLoaded + loaded);
        const estimatedClips = Math.min(
          completedClips + Math.max(0, genderInfo.clips.length - 1),
          completedClips +
            Math.floor((loaded / Math.max(1, genderInfo.totalBytes)) * genderInfo.clips.length)
        );
        onProgress?.({
          completed: estimatedClips,
          total: totalClips,
          bytesDownloaded: bytesSoFar,
          totalBytes,
        });
      },
      signal
    );

    if (bundleBytes.byteLength < genderInfo.totalBytes) {
      throw new Error('Downloaded voice pack was incomplete. Please try again.');
    }

    for (const clip of genderInfo.clips) {
      if (signal?.aborted) {
        throw new DOMException('Download cancelled', 'AbortError');
      }
      const clipUrl = resolveAppAssetPath(clip.url);
      const slice = bundleBytes.slice(clip.offset, clip.offset + clip.bytes);
      await cache.put(
        clipUrl,
        new Response(slice, {
          status: 200,
          headers: {
            'Content-Type': 'audio/mpeg',
            'Content-Length': String(clip.bytes),
          },
        })
      );
    }

    baseBytesLoaded += genderInfo.totalBytes;
    completedClips += genderInfo.clips.length;
    onProgress?.({
      completed: completedClips,
      total: totalClips,
      bytesDownloaded: baseBytesLoaded,
      totalBytes,
    });
  }
}

export async function clearOfflineVoices(genders?: VoiceGender[]): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  if (!genders || (genders.includes('female') && genders.includes('male'))) {
    await caches.delete(OFFLINE_VOICE_CACHE);
    return;
  }
  const cache = await caches.open(OFFLINE_VOICE_CACHE);
  const keys = await cache.keys();
  for (const req of keys) {
    const pathname = new URL(req.url).pathname;
    if (genders.some((g) => pathname.startsWith(resolveAppAssetPath(`/voices/${g}/`)))) {
      await cache.delete(req);
    }
  }
}
