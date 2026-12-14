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

export function formatSizeMb(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  if (mb < 0.1) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${mb.toFixed(1)} MB`;
}

export function buildVoiceClipUrl(gender: VoiceGender, cleanText: string): string {
  const id = hashSpeechKey(cleanText);
  return `/voices/${gender}/${id}.mp3`;
}

export async function loadVoiceManifest(): Promise<VoicePackManifest | null> {
  if (typeof window === 'undefined') return null;
  const manifestUrl = '/voices/manifest.json';

  if (typeof navigator !== 'undefined' && navigator.onLine) {
    try {
      const res = await fetch(manifestUrl, { cache: 'no-cache' });
      if (res.ok) {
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
      if (cachedPaths.has(clip.url)) {
        femaleCachedCount += 1;
        cachedBytes += clip.bytes;
      }
    }
    for (const clip of manifest.voices.male.clips) {
      if (cachedPaths.has(clip.url)) {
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
  // Ensure manifest itself is stored in offline cache
  try {
    const mRes = await fetch('/voices/manifest.json', { cache: 'no-cache', signal });
    if (mRes.ok) await cache.put('/voices/manifest.json', mRes);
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
      const existing = await cache.match(clip.url);
      if (!existing) {
        const res = await fetch(clip.url, { signal });
        if (!res.ok) {
          throw new Error(`Could not download voice clip (${res.status}).`);
        }
        await cache.put(clip.url, res);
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
    if (genders.some((g) => pathname.startsWith(`/voices/${g}/`))) {
      await cache.delete(req);
    }
  }
}
