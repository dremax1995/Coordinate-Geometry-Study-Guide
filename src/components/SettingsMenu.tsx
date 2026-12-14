import React, { useEffect, useRef } from 'react';
import {
  Bell,
  BellOff,
  MessageSquare,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  X,
  Palette,
  Check,
  Download,
  HardDriveDownload,
  Trash2,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { VoiceGender } from '../utils/audioEngine';
import { THEME_OPTIONS, ThemeId } from '../utils/theme';
import { PWAInstallButton } from './PWAInstallButton';
import { OfflineVoicesController } from '../hooks/useOfflineVoices';
import { BASE_APP_BYTES, formatSizeMb } from '../utils/offlineVoicePack';

interface Props {
  open: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLButtonElement | null>;
  sfxOn: boolean;
  onToggleSfx: () => void;
  voiceOn: boolean;
  onToggleVoice: () => void;
  voiceGender: VoiceGender;
  onChangeVoiceGender: (g: VoiceGender) => void;
  muted: boolean;
  onToggleMute: () => void;
  speaking: boolean;
  voiceLoading: boolean;
  voiceError: string | null;
  onPreviewVoice: () => void;
  onStopSpeaking: () => void;
  theme: ThemeId;
  onChangeTheme: (t: ThemeId) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  offlineVoices: OfflineVoicesController;
}

export const SettingsMenu: React.FC<Props> = ({
  open,
  onClose,
  anchorRef,
  sfxOn,
  onToggleSfx,
  voiceOn,
  onToggleVoice,
  voiceGender,
  onChangeVoiceGender,
  muted,
  onToggleMute,
  speaking,
  voiceLoading,
  voiceError,
  onPreviewVoice,
  onStopSpeaking,
  theme,
  onChangeTheme,
  darkMode,
  onToggleDarkMode,
  offlineVoices,
}) => {
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        panelRef.current &&
        !panelRef.current.contains(target) &&
        anchorRef.current &&
        !anchorRef.current.contains(target)
      ) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open, onClose, anchorRef]);

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Study Guide Settings"
      data-testid="settings-menu-panel"
      className="fixed right-4 top-16 z-50 max-h-[calc(100vh-5rem)] w-[min(92vw,360px)] overflow-y-auto rounded-xl border border-slate-200 bg-white p-5 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
        <h2 className="text-base font-bold">Settings</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close settings menu"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Sound & Voice Settings */}
      <div className="mt-4 space-y-3">
        <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
          Sound &amp; Natural Voice Narration
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onToggleSfx}
            aria-pressed={sfxOn}
            data-testid="settings-sfx-toggle"
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              sfxOn
                ? 'border-emerald-500 bg-emerald-600 text-white'
                : 'border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {sfxOn ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
            <span>SFX: {sfxOn ? 'On' : 'Off'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleVoice}
            aria-pressed={voiceOn}
            data-testid="settings-voice-toggle"
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              voiceOn
                ? 'border-emerald-500 bg-emerald-600 text-white'
                : 'border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Auto Voice: {voiceOn ? 'On' : 'Off'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex-1">
            <label htmlFor="settings-voice-select" className="sr-only">
              Select narrator voice
            </label>
            <select
              id="settings-voice-select"
              value={voiceGender}
              onChange={(e) => onChangeVoiceGender(e.target.value as VoiceGender)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 cursor-pointer"
            >
              <option value="female">Female Voice (Kore)</option>
              <option value="male">Male Voice (Charon)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={muted}
            data-testid="settings-mute-toggle"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              muted
                ? 'border-rose-500 bg-rose-600 text-white'
                : 'border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span>{muted ? 'Muted' : 'Unmuted'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPreviewVoice}
            disabled={muted || voiceLoading}
            data-testid="settings-preview-voice"
            className="theme-soft-surface theme-text-accent flex-1 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {voiceLoading
              ? 'Preparing natural voice...'
              : `Test ${voiceGender === 'female' ? 'Female' : 'Male'} Voice`}
          </button>

          {(speaking || voiceLoading) && (
            <button
              type="button"
              onClick={onStopSpeaking}
              className="rounded-lg border border-sky-400 bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer"
            >
              Stop
            </button>
          )}
        </div>

        {voiceError && (
          <div
            role="alert"
            data-testid="settings-voice-error"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200"
          >
            {voiceError}
          </div>
        )}
      </div>

      {/* Theme Colour Combinations */}
      <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
          <Palette className="h-3.5 w-3.5" />
          <span>Theme Colour Combination</span>
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Theme colour combination">
          {THEME_OPTIONS.map((opt) => {
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                data-testid={`theme-option-${opt.id}`}
                onClick={() => onChangeTheme(opt.id)}
                className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-slate-900 bg-slate-100 text-slate-900 dark:border-white dark:bg-slate-800 dark:text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="flex shrink-0 -space-x-1">
                    <span
                      className="h-4 w-4 rounded-full border border-white dark:border-slate-900"
                      style={{ backgroundColor: opt.swatchPrimary }}
                    />
                    <span
                      className="h-4 w-4 rounded-full border border-white dark:border-slate-900"
                      style={{ backgroundColor: opt.swatchSecondary }}
                    />
                  </span>
                  <span className="truncate">{opt.label}</span>
                </span>
                {active && <Check className="h-3.5 w-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dark Mode Toggle */}
      <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">Dark Mode</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {darkMode ? 'Low-glare dark workspace' : 'Crisp daylight study mode'}
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={darkMode}
            aria-label="Toggle dark mode"
            data-testid="settings-darkmode-toggle"
            onClick={onToggleDarkMode}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              darkMode
                ? 'border-amber-400/50 bg-slate-800 text-amber-300 hover:bg-slate-700'
                : 'border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200'
            }`}
          >
            {darkMode ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            <span>{darkMode ? 'Dark On' : 'Light On'}</span>
          </button>
        </div>
      </div>

      {/* Offline App & Installation */}
      <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800 space-y-4">
        <div>
          <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
            <Download className="h-3.5 w-3.5" />
            <span>Offline App &amp; Installation</span>
          </div>
          <PWAInstallButton variant="settings" />
        </div>

        {/* Offline Natural Voice Pack Management */}
        {offlineVoices.manifest && (
          <div
            className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/60"
            data-testid="settings-offline-voices-section"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-bold text-slate-900 dark:text-slate-100">
                <HardDriveDownload className="h-3.5 w-3.5" />
                Offline Natural Voices
              </span>
              <span className="rounded-full bg-slate-200/80 px-2 py-0.5 font-mono-num text-[10px] font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                App: {formatSizeMb(BASE_APP_BYTES + offlineVoices.downloaded.cachedBytes)}
              </span>
            </div>

            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
              Without downloading ({formatSizeMb(BASE_APP_BYTES)} base app), natural voices still play
              whenever you are <strong>online</strong>. Download clips below to keep natural voices
              when <strong>offline</strong>:
            </p>

            {offlineVoices.error && (
              <div className="mt-2 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-medium text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200">
                {offlineVoices.error}
              </div>
            )}

            {offlineVoices.downloading && offlineVoices.progress ? (
              <div className="mt-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="inline-flex items-center gap-1">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    {offlineVoices.progress.completed}/{offlineVoices.progress.total} clips
                  </span>
                  <button
                    type="button"
                    onClick={offlineVoices.cancelDownload}
                    className="text-rose-600 hover:underline dark:text-rose-400 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                  <div
                    className="theme-btn-primary h-full transition-all"
                    style={{
                      width: `${
                        offlineVoices.progress.total > 0
                          ? Math.round(
                              (offlineVoices.progress.completed / offlineVoices.progress.total) * 100
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="mt-2.5 space-y-1.5">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    disabled={offlineVoices.downloaded.femaleDownloaded}
                    onClick={() => void offlineVoices.startDownload(['female'])}
                    data-testid="settings-download-female-btn"
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {offlineVoices.downloaded.femaleDownloaded ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" /> Female Saved
                      </span>
                    ) : (
                      `Female (+${formatSizeMb(offlineVoices.manifest.voices.female.totalBytes)})`
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={offlineVoices.downloaded.maleDownloaded}
                    onClick={() => void offlineVoices.startDownload(['male'])}
                    data-testid="settings-download-male-btn"
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {offlineVoices.downloaded.maleDownloaded ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" /> Male Saved
                      </span>
                    ) : (
                      `Male (+${formatSizeMb(offlineVoices.manifest.voices.male.totalBytes)})`
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {!offlineVoices.downloaded.femaleDownloaded &&
                    !offlineVoices.downloaded.maleDownloaded && (
                      <button
                        type="button"
                        onClick={() => void offlineVoices.startDownload(['female', 'male'])}
                        data-testid="settings-download-both-btn"
                        className="theme-btn-primary flex-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
                      >
                        Download Both (+
                        {formatSizeMb(
                          offlineVoices.manifest.voices.female.totalBytes +
                            offlineVoices.manifest.voices.male.totalBytes
                        )}
                        )
                      </button>
                    )}

                  {(offlineVoices.downloaded.femaleDownloaded ||
                    offlineVoices.downloaded.maleDownloaded) && (
                    <button
                      type="button"
                      onClick={() => void offlineVoices.removeVoices()}
                      data-testid="settings-remove-offline-voices-btn"
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-800/70 dark:bg-slate-900 dark:text-rose-300 dark:hover:bg-rose-950/30 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      Remove Offline Voices (Reclaim{' '}
                      {formatSizeMb(offlineVoices.downloaded.cachedBytes)})
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
