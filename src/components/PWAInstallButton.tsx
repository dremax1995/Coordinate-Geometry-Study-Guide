import React, { useState } from 'react';
import { Download, Smartphone, CheckCircle2, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface Props {
  variant?: 'header' | 'settings';
}

export const PWAInstallButton: React.FC<Props> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const iosModal = showIOSGuide ? (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-label="Install on iPhone or iPad"
      onClick={() => setShowIOSGuide(false)}
    >
      <div
        className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold">Install on iPhone / iPad</h3>
          <button
            type="button"
            onClick={() => setShowIOSGuide(false)}
            aria-label="Close installation guide"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <ol className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
          <li>
            1. Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.
          </li>
          <li>
            2. Scroll down and tap <strong>Add to Home Screen</strong>.
          </li>
          <li>
            3. Tap <strong>Add</strong> to save the study guide for offline study.
          </li>
        </ol>
        <button
          type="button"
          onClick={() => setShowIOSGuide(false)}
          className="theme-btn-primary mt-4 w-full rounded-lg py-2 text-sm font-semibold cursor-pointer"
        >
          Got It
        </button>
      </div>
    </div>
  ) : null;

  if (variant === 'header') {
    if (isInstalled) return null;

    if (isInstallable) {
      return (
        <button
          type="button"
          onClick={() => void install()}
          data-testid="header-pwa-install-btn"
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300/40 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500/30 transition-colors cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Install App</span>
        </button>
      );
    }

    if (isIOS) {
      return (
        <>
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            data-testid="header-pwa-ios-btn"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Install App</span>
          </button>
          {iosModal}
        </>
      );
    }

    return null;
  }

  // Settings panel variant — always gives students clear offline installation status or prompt
  return (
    <div className="space-y-2" data-testid="settings-pwa-section">
      {isInstalled ? (
        <div className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/40 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Installed for Offline Study</span>
        </div>
      ) : isInstallable ? (
        <button
          type="button"
          onClick={() => void install()}
          data-testid="settings-pwa-install-btn"
          className="theme-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer"
        >
          <Download className="h-4 w-4 shrink-0" />
          <span>Download / Install Offline App</span>
        </button>
      ) : isIOS ? (
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          data-testid="settings-pwa-ios-btn"
          className="theme-soft-surface theme-text-accent inline-flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold hover:opacity-90 cursor-pointer"
        >
          <Smartphone className="h-4 w-4 shrink-0" />
          <span>Install on iPhone / iPad</span>
        </button>
      ) : (
        <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 leading-relaxed dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
          Once opened in a standalone browser tab, click your browser&apos;s{' '}
          <strong>Install App</strong> icon (or <strong>Add to Home Screen</strong>) to download all
          lessons and practice sets offline.
        </p>
      )}
      {iosModal}
    </div>
  );
};
