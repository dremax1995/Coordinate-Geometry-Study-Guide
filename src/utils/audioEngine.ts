import { clampSpeechText, cleanMathSpeech } from './speechText';
import {
  fetchStaticVoiceBlobUrl,
  getCachedVoiceBlobUrl,
  resolveAppAssetPath,
} from './offlineVoicePack';

export type VoiceGender = 'female' | 'male';

export interface VoiceStatus {
  speaking: boolean;
  loading: boolean;
  error: string | null;
}

class StudioAudioEngine {
  private ctx: AudioContext | null = null;
  public sfxEnabled = true;
  public voiceEnabled = false;
  public muted = false;
  public gender: VoiceGender = 'female';

  private status: VoiceStatus = { speaking: false, loading: false, error: null };
  private statusListeners: Set<(status: VoiceStatus) => void> = new Set();
  private speakingListeners: Set<(speaking: boolean) => void> = new Set();

  private currentAudio: HTMLAudioElement | null = null;
  private abortController: AbortController | null = null;
  private audioCache: Map<string, string> = new Map();
  private speechSeq = 0;

  public onSpeakingChange(cb: (speaking: boolean) => void): () => void {
    this.speakingListeners.add(cb);
    return () => this.speakingListeners.delete(cb);
  }

  public onStatusChange(cb: (status: VoiceStatus) => void): () => void {
    this.statusListeners.add(cb);
    cb({ ...this.status });
    return () => this.statusListeners.delete(cb);
  }

  private setStatus(patch: Partial<VoiceStatus>) {
    const prevSpeaking = this.status.speaking;
    this.status = { ...this.status, ...patch };
    this.statusListeners.forEach((cb) => cb({ ...this.status }));
    if (patch.speaking !== undefined && patch.speaking !== prevSpeaking) {
      this.speakingListeners.forEach((cb) => cb(this.status.speaking));
    }
  }

  public clearError() {
    if (this.status.error) {
      this.setStatus({ error: null });
    }
  }

  private ensureCtx() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private playTone(
    freq: number,
    startOffset: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainVal = 0.12
  ) {
    if (this.muted || !this.sfxEnabled) return;
    this.ensureCtx();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime + startOffset);
      gain.gain.setValueAtTime(0.001, this.ctx.currentTime + startOffset);
      gain.gain.exponentialRampToValueAtTime(gainVal, this.ctx.currentTime + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + startOffset + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(this.ctx.currentTime + startOffset);
      osc.stop(this.ctx.currentTime + startOffset + duration + 0.02);
    } catch {
      // Ignore audio errors when context cannot start
    }
  }

  private celebrationIdx = 0;

  public playCorrect() {
    const variant = this.celebrationIdx % 6;
    this.celebrationIdx += 1;

    if (variant === 0) {
      this.playTone(523.25, 0, 0.14, 'triangle', 0.14);
      this.playTone(659.25, 0.08, 0.15, 'triangle', 0.14);
      this.playTone(783.99, 0.16, 0.2, 'triangle', 0.15);
      this.playTone(1046.5, 0.24, 0.3, 'sine', 0.13);
    } else if (variant === 1) {
      [587.33, 739.99, 880, 1174.66, 1479.98].forEach((freq, i) => {
        this.playTone(freq, i * 0.055, 0.2, 'sine', 0.11);
      });
    } else if (variant === 2) {
      this.playTone(440, 0, 0.12, 'triangle', 0.12);
      this.playTone(554.37, 0.09, 0.12, 'triangle', 0.12);
      this.playTone(659.25, 0.18, 0.32, 'triangle', 0.14);
      this.playTone(880, 0.18, 0.34, 'sine', 0.11);
    } else if (variant === 3) {
      this.playTone(392.0, 0, 0.1, 'triangle', 0.12);
      this.playTone(523.25, 0.08, 0.1, 'triangle', 0.12);
      this.playTone(659.25, 0.16, 0.12, 'triangle', 0.13);
      this.playTone(783.99, 0.24, 0.28, 'sine', 0.14);
    } else if (variant === 4) {
      [330, 440, 554.37, 659.25, 880, 1108.73].forEach((freq, i) => {
        this.playTone(freq, i * 0.045, 0.18, 'triangle', 0.11);
      });
    } else {
      this.playTone(659.25, 0, 0.1, 'sine', 0.13);
      this.playTone(987.77, 0.11, 0.26, 'sine', 0.14);
      this.playTone(1318.51, 0.2, 0.28, 'triangle', 0.11);
    }
  }

  public playMilestone() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, idx) => {
      this.playTone(n, idx * 0.08, 0.26, 'triangle', 0.14);
    });
  }

  public playIncorrect() {
    this.playTone(246.94, 0, 0.15, 'sine', 0.11);
    this.playTone(207.65, 0.12, 0.22, 'sine', 0.1);
  }

  public playStep() {
    this.playTone(680, 0, 0.07, 'sine', 0.06);
  }

  private base64ToBlobUrl(base64: string, mimeType: string): string {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType });
    return URL.createObjectURL(blob);
  }

  private playUrl(url: string, seq: number) {
    if (seq !== this.speechSeq || this.muted) return;
    const audio = new Audio(url);
    this.currentAudio = audio;
    audio.onended = () => {
      if (this.currentAudio === audio) {
        this.currentAudio = null;
        this.setStatus({ speaking: false, loading: false });
      }
    };
    audio.onerror = () => {
      if (this.currentAudio === audio) {
        this.currentAudio = null;
        this.setStatus({
          speaking: false,
          loading: false,
          error: 'Could not play the generated voice clip.',
        });
      }
    };
    this.setStatus({ speaking: true, loading: false, error: null });
    audio.play().catch(() => {
      if (this.currentAudio === audio) {
        this.currentAudio = null;
        this.setStatus({
          speaking: false,
          loading: false,
          error: 'Browser blocked audio playback. Click Listen again to play.',
        });
      }
    });
  }

  private speakOfflineBrowser(clean: string, seq: number) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.setStatus({
        loading: false,
        speaking: false,
        error: 'Offline voice synthesis is not supported by this browser.',
      });
      return;
    }
    const voices = window.speechSynthesis.getVoices() || [];
    const enVoices = voices.filter((v) => /^en/i.test(v.lang));
    const pool = enVoices.length ? enVoices : voices;
    const femaleRx =
      /(female|libby|sonia|hazel|kate|samantha|victoria|karen|zira|susan|serena|moira|tessa)/i;
    const maleRx = /(male|daniel|george|ryan|david|mark|alex|oliver|thomas|arthur|fred)/i;
    const chosen =
      this.gender === 'female'
        ? pool.find((v) => femaleRx.test(v.name)) || pool.find((v) => /en-GB/i.test(v.lang)) || pool[0]
        : pool.find((v) => maleRx.test(v.name)) || pool.find((v) => !femaleRx.test(v.name)) || pool[0];

    const utter = new SpeechSynthesisUtterance(clean);
    if (chosen) utter.voice = chosen;
    utter.lang = (chosen && chosen.lang) || 'en-GB';
    utter.rate = 0.98;
    utter.onstart = () => {
      if (seq === this.speechSeq) this.setStatus({ speaking: true, loading: false, error: null });
    };
    utter.onend = () => {
      if (seq === this.speechSeq) this.setStatus({ speaking: false, loading: false });
    };
    utter.onerror = () => {
      if (seq === this.speechSeq) this.setStatus({ speaking: false, loading: false });
    };
    window.speechSynthesis.speak(utter);
  }

  public async speak(text: string, force = true): Promise<void> {
    if (this.muted || (!this.voiceEnabled && !force)) return;
    if (typeof window === 'undefined') return;

    const clean = clampSpeechText(cleanMathSpeech(text));
    if (!clean) return;

    this.stopSpeech();
    const seq = ++this.speechSeq;
    const gender = this.gender;
    const cacheKey = `${gender}:${clean}`;

    const cachedUrl = this.audioCache.get(cacheKey);
    if (cachedUrl) {
      this.playUrl(cachedUrl, seq);
      return;
    }

    const offlinePackUrl = await getCachedVoiceBlobUrl(gender, clean);
    if (seq !== this.speechSeq) return;
    if (offlinePackUrl) {
      if (this.audioCache.size >= 40) {
        const oldestKey = this.audioCache.keys().next().value;
        if (oldestKey) {
          const oldUrl = this.audioCache.get(oldestKey);
          if (oldUrl) URL.revokeObjectURL(oldUrl);
          this.audioCache.delete(oldestKey);
        }
      }
      this.audioCache.set(cacheKey, offlinePackUrl);
      this.playUrl(offlinePackUrl, seq);
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      this.speakOfflineBrowser(clean, seq);
      return;
    }

    const controller = new AbortController();
    this.abortController = controller;
    this.setStatus({ loading: true, speaking: false, error: null });

    const cacheAndPlay = (url: string) => {
      if (this.audioCache.size >= 40) {
        const oldestKey = this.audioCache.keys().next().value;
        if (oldestKey) {
          const oldUrl = this.audioCache.get(oldestKey);
          if (oldUrl) URL.revokeObjectURL(oldUrl);
          this.audioCache.delete(oldestKey);
        }
      }
      this.audioCache.set(cacheKey, url);
      this.playUrl(url, seq);
    };

    try {
      // Try pre-recorded static voice pack first so static hosts (GitHub Pages) play natural voices online
      const staticUrl = await fetchStaticVoiceBlobUrl(gender, clean, controller.signal);
      if (seq !== this.speechSeq) return;
      if (staticUrl) {
        cacheAndPlay(staticUrl);
        return;
      }

      const response = await fetch(resolveAppAssetPath('/api/tts'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean, gender }),
        signal: controller.signal,
      });

      if (seq !== this.speechSeq) return;

      const contentType = (response.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('application/json')) {
        // Static host (e.g. GitHub Pages) has no /api/tts backend; fall back cleanly
        this.speakOfflineBrowser(clean, seq);
        return;
      }

      const payload = (await response.json().catch(() => ({}))) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };

      if (!response.ok || !payload.audioBase64) {
        // Fall back to built-in device voice on static 404/405/503 responses
        if (response.status === 404 || response.status === 405 || response.status === 503) {
          this.speakOfflineBrowser(clean, seq);
          return;
        }
        this.setStatus({
          loading: false,
          speaking: false,
          error: payload.error || 'Natural voice narration could not be generated.',
        });
        return;
      }

      const blobUrl = this.base64ToBlobUrl(payload.audioBase64, payload.mimeType || 'audio/wav');
      cacheAndPlay(blobUrl);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (seq !== this.speechSeq) return;
      this.speakOfflineBrowser(clean, seq);
    } finally {
      if (this.abortController === controller) {
        this.abortController = null;
      }
    }
  }

  public autoSpeak(text: string) {
    if (this.voiceEnabled && !this.muted) {
      void this.speak(text, true);
    }
  }

  public stopSpeech() {
    this.speechSeq += 1;
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.setStatus({ speaking: false, loading: false });
  }
}

export const audioEngine = new StudioAudioEngine();
