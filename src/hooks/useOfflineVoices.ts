import { useCallback, useEffect, useRef, useState } from 'react';
import type { VoiceGender } from '../utils/audioEngine';
import {
  clearOfflineVoices,
  downloadOfflineVoices,
  DownloadedVoiceState,
  getDownloadedVoiceState,
  loadVoiceManifest,
  OFFLINE_VOICE_PROMPT_DISMISSED_KEY,
  VoiceDownloadProgress,
  VoicePackManifest,
} from '../utils/offlineVoicePack';
import { useOnlineStatus } from './usePWAInstall';

export interface OfflineVoicesController {
  manifest: VoicePackManifest | null;
  manifestLoaded: boolean;
  downloaded: DownloadedVoiceState;
  downloading: VoiceGender[] | null;
  progress: VoiceDownloadProgress | null;
  error: string | null;
  promptVisible: boolean;
  dismissPrompt: (remember?: boolean) => void;
  openPrompt: () => void;
  startDownload: (genders: VoiceGender[]) => Promise<void>;
  cancelDownload: () => void;
  removeVoices: (genders?: VoiceGender[]) => Promise<void>;
}

export function useOfflineVoices(): OfflineVoicesController {
  const isOnline = useOnlineStatus();
  const [manifest, setManifest] = useState<VoicePackManifest | null>(null);
  const [manifestLoaded, setManifestLoaded] = useState(false);
  const [downloaded, setDownloaded] = useState<DownloadedVoiceState>({
    femaleDownloaded: false,
    maleDownloaded: false,
    femaleCachedCount: 0,
    maleCachedCount: 0,
    totalClipCount: 0,
    cachedBytes: 0,
  });
  const [downloading, setDownloading] = useState<VoiceGender[] | null>(null);
  const [progress, setProgress] = useState<VoiceDownloadProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [promptVisible, setPromptVisible] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const refreshState = useCallback(async (m: VoicePackManifest | null) => {
    const state = await getDownloadedVoiceState(m);
    setDownloaded(state);
    return state;
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const m = await loadVoiceManifest();
      if (!active) return;
      setManifest(m);
      setManifestLoaded(true);
      const state = await refreshState(m);
      if (!active) return;

      // Prompt once after a short settle if manifest is ready, user is online, and nothing downloaded yet
      let dismissed = false;
      try {
        dismissed = localStorage.getItem(OFFLINE_VOICE_PROMPT_DISMISSED_KEY) === '1';
      } catch {
        // Ignore storage restrictions
      }
      if (m && m.clipCount > 0 && !dismissed && !state.femaleDownloaded && !state.maleDownloaded) {
        setTimeout(() => {
          if (active) setPromptVisible(true);
        }, 1200);
      }
    })();

    return () => {
      active = false;
    };
  }, [refreshState]);

  const dismissPrompt = useCallback((remember = true) => {
    setPromptVisible(false);
    if (remember) {
      try {
        localStorage.setItem(OFFLINE_VOICE_PROMPT_DISMISSED_KEY, '1');
      } catch {
        // Ignore storage restrictions
      }
    }
  }, []);

  const openPrompt = useCallback(() => {
    setError(null);
    setPromptVisible(true);
  }, []);

  const cancelDownload = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setDownloading(null);
    setProgress(null);
  }, []);

  const startDownload = useCallback(
    async (genders: VoiceGender[]) => {
      if (!manifest) return;
      if (!isOnline) {
        setError('Connect to the internet first to download the natural voice clips.');
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setError(null);
      setDownloading(genders);

      try {
        await downloadOfflineVoices(
          genders,
          manifest,
          (p) => setProgress(p),
          controller.signal
        );
        await refreshState(manifest);
        try {
          localStorage.setItem(OFFLINE_VOICE_PROMPT_DISMISSED_KEY, '1');
        } catch {
          // Ignore storage errors
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          await refreshState(manifest);
          return;
        }
        setError(err instanceof Error ? err.message : 'Unable to download voice clips.');
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
        setDownloading(null);
        setProgress(null);
      }
    },
    [isOnline, manifest, refreshState]
  );

  const removeVoices = useCallback(
    async (genders?: VoiceGender[]) => {
      await clearOfflineVoices(genders);
      await refreshState(manifest);
    },
    [manifest, refreshState]
  );

  return {
    manifest,
    manifestLoaded,
    downloaded,
    downloading,
    progress,
    error,
    promptVisible,
    dismissPrompt,
    openPrompt,
    startDownload,
    cancelDownload,
    removeVoices,
  };
}
