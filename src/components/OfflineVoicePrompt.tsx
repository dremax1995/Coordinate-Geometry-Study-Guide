import React from 'react';
import { Volume2, Wifi, HardDriveDownload, CheckCircle2, X, Loader2 } from 'lucide-react';
import { OfflineVoicesController } from '../hooks/useOfflineVoices';
import { BASE_APP_BYTES, formatSizeMb } from '../utils/offlineVoicePack';
import { useOnlineStatus } from '../hooks/usePWAInstall';

interface Props {
  controller: OfflineVoicesController;
}

export const OfflineVoicePrompt: React.FC<Props> = ({ controller }) => {
  const isOnline = useOnlineStatus();
  const {
    manifest,
    downloaded,
    downloading,
    progress,
    error,
    promptVisible,
    dismissPrompt,
    startDownload,
    cancelDownload,
  } = controller;

  if (!promptVisible || !manifest) return null;

  const femaleBytes = manifest.voices.female.totalBytes;
  const maleBytes = manifest.voices.male.totalBytes;
  const bothBytes = femaleBytes + maleBytes;
  const isDownloading = downloading !== null;
  const pct =
    progress && progress.total > 0 ? Math.round((progress.completed / progress.total) * 100) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="offline-voice-prompt-title"
      data-testid="offline-voice-prompt-modal"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="theme-soft-surface theme-text-accent flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border">
              <HardDriveDownload className="h-5 w-5" />
            </div>
            <div>
              <h2 id="offline-voice-prompt-title" className="text-base font-extrabold">
                Download Natural Voices for Offline Study?
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Optional audio pack — your study guide stays lightweight unless you choose to save it.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => dismissPrompt(false)}
            aria-label="Close offline voice prompt"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Clear comparison of Online-only vs Offline Download + Exact Size Differences */}
        <div className="mt-4 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-800/60">
          <div className="flex items-start gap-2 text-slate-700 dark:text-slate-200">
            <Wifi className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
            <div>
              <span className="font-bold">If you do not download (Current app size: {formatSizeMb(BASE_APP_BYTES)}):</span>{' '}
              You can <strong>still use the natural Kore &amp; Charon voices anytime you are online</strong> with zero extra storage. When offline, lessons and quizzes still work and voice falls back to your device&apos;s built-in voice.
            </div>
          </div>

          <div className="flex items-start gap-2 text-slate-700 dark:text-slate-200">
            <Volume2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <span className="font-bold">If you download for offline use:</span> Saves all{' '}
              <strong>{manifest.clipCount} pre-recorded natural voice clips</strong> onto your device so natural voices work <strong>100% offline</strong> too:
              <ul className="mt-1.5 space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                <li>
                  • <strong>Female Voice (Kore):</strong> +{formatSizeMb(femaleBytes)} (Total app:{' '}
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formatSizeMb(BASE_APP_BYTES + femaleBytes)}
                  </span>
                  )
                </li>
                <li>
                  • <strong>Male Voice (Charon):</strong> +{formatSizeMb(maleBytes)} (Total app:{' '}
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formatSizeMb(BASE_APP_BYTES + maleBytes)}
                  </span>
                  )
                </li>
                <li>
                  • <strong>Both Natural Voices:</strong> +{formatSizeMb(bothBytes)} (Total app:{' '}
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formatSizeMb(BASE_APP_BYTES + bothBytes)}
                  </span>
                  )
                </li>
              </ul>
            </div>
          </div>
        </div>

        {!isOnline && (
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200">
            You are currently offline. Connect to the internet to download the natural voice clips.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200"
          >
            {error}
          </div>
        )}

        {isDownloading && progress ? (
          <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/70">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Downloading clip {progress.completed} of {progress.total}...
              </span>
              <span className="font-mono-num">
                {formatSizeMb(progress.bytesDownloaded)} / {formatSizeMb(progress.totalBytes)} ({pct}%)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className="theme-btn-primary h-full transition-all duration-150"
                style={{ width: `${pct}%` }}
              />
            </div>
            <button
              type="button"
              onClick={cancelDownload}
              className="mt-1 text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400 cursor-pointer"
            >
              Cancel Download
            </button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              disabled={!isOnline || downloaded.femaleDownloaded}
              onClick={() => void startDownload(['female'])}
              data-testid="prompt-download-female-btn"
              className={`rounded-xl border px-3 py-2.5 text-center text-xs font-bold transition-colors cursor-pointer disabled:opacity-60 ${
                downloaded.femaleDownloaded
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {downloaded.femaleDownloaded ? (
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Female Saved
                </span>
              ) : (
                <>
                  <div>Female Only</div>
                  <div className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    +{formatSizeMb(femaleBytes)}
                  </div>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={!isOnline || downloaded.maleDownloaded}
              onClick={() => void startDownload(['male'])}
              data-testid="prompt-download-male-btn"
              className={`rounded-xl border px-3 py-2.5 text-center text-xs font-bold transition-colors cursor-pointer disabled:opacity-60 ${
                downloaded.maleDownloaded
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {downloaded.maleDownloaded ? (
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Male Saved
                </span>
              ) : (
                <>
                  <div>Male Only</div>
                  <div className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    +{formatSizeMb(maleBytes)}
                  </div>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={!isOnline || (downloaded.femaleDownloaded && downloaded.maleDownloaded)}
              onClick={() => void startDownload(['female', 'male'])}
              data-testid="prompt-download-both-btn"
              className="theme-btn-primary rounded-xl px-3 py-2.5 text-center text-xs font-bold transition-opacity hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              {downloaded.femaleDownloaded && downloaded.maleDownloaded ? (
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Both Saved
                </span>
              ) : (
                <>
                  <div>Download Both</div>
                  <div className="mt-0.5 text-[11px] font-medium text-white/85">
                    +{formatSizeMb(bothBytes)}
                  </div>
                </>
              )}
            </button>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            You can download or remove these anytime in Settings.
          </span>
          <button
            type="button"
            onClick={() => dismissPrompt(true)}
            data-testid="prompt-skip-online-only-btn"
            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            {downloaded.femaleDownloaded || downloaded.maleDownloaded
              ? 'Done'
              : 'Keep Online-Only (Don’t Ask Again)'}
          </button>
        </div>
      </div>
    </div>
  );
};
