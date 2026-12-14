import { hashSpeechKey } from './speechText';
import type { VoiceGender } from './audioEngine';

export const OFFLINE_VOICE_CACHE = 'csec-offline-voices-v1';
export const OFFLINE_VOICE_PROMPT_DISMISSED_KEY = 'csec_offline_voice_prompt_dismissed_v1';
export const BASE_APP_BYTES = 2_750_000;

export interface VoicePackClip {
  id: string;
  url: string;
  bytes: number;
}

export interface VoicePackGenderInfo {
  voiceName: string;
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

export async function loadVoiceManifest(): Promise<VoicePackManifest | null> {
  if (typeof window === 'undefined') return null;
  const manifestUrl = resolveAppAssetPath('/voices/manifest.json');

  if (typeof navigator !== 'undefined' && navigator.onLine) {
    try {
      const res = await fetch(manifestUrl, { cache: 'no-cache' });
      if (res.ok) {
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (!ct || ct.includes('json')) {
          const cloned = res.clone();
          const data = (await res.json()) as VoicePackManifest;
          if ('caches' in window) {
            caches
              .open(OFFLINE_VOICE_CACHE)
              .then((c) => c.put(manifestUrl, cloned))
              .catch(() => {});
          }
          return data;
        }
      }
    } catch {
      // Fall back to cached manifest if network failed
    }
  }

  if ('caches' in window) {
    try {
      const cache = await caches.open(OFFLINE_VOICE_CACHE);
      const hit = await cache.match(manifestUrl);
      if (hit && hit.ok) {
        return (await hit.json()) as VoicePackManifest;
      }
    } catch {
      // Ignore cache read error
    }
  }

  return null;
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
  try {
    const url = buildVoiceClipUrl(gender, cleanText);
    const res = await fetch(url, { signal });
    if (!res.ok) return null;
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    // Guard against static SPA fallbacks returning 200 text/html for missing paths
    if (ct && !ct.startsWith('audio/') && !ct.includes('octet-stream')) {
      return null;
    }
    const blob = await res.blob();
    if (blob.size < 64) return null;
    return URL.createObjectURL(blob);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    return null;
  }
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
  const manifestUrl = resolveAppAssetPath('/voices/manifest.json');
  // Ensure manifest itself is stored in offline cache
  try {
    const mRes = await fetch(manifestUrl, { cache: 'no-cache', signal });
    if (mRes.ok) await cache.put(manifestUrl, mRes);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
  }

  const clips: VoicePackClip[] = [];
  let totalBytes = 0;
  for (const g of genders) {
    for (const c of manifest.voices[g].clips) {
      clips.push(c);
      totalBytes += c.bytes;
    }
  }

  let completed = 0;
  let bytesDownloaded = 0;
  let cursor = 0;
  const CONCURRENCY = 4;

  onProgress?.({ completed: 0, total: clips.length, bytesDownloaded: 0, totalBytes });

  async function worker() {
    while (cursor < clips.length) {
      if (signal?.aborted) {
        throw new DOMException('Download cancelled', 'AbortError');
      }
      const idx = cursor++;
      const clip = clips[idx];
      const clipUrl = resolveAppAssetPath(clip.url);
      const existing = await cache.match(clipUrl);
      if (!existing) {
        const res = await fetch(clipUrl, { signal });
        if (!res.ok) {
          throw new Error(`Could not download voice clip (${res.status}).`);
        }
        await cache.put(clipUrl, res);
      }
      completed += 1;
      bytesDownloaded += clip.bytes;
      onProgress?.({
        completed,
        total: clips.length,
        bytesDownloaded,
        totalBytes,
      });
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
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
