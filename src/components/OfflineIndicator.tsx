import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="offline-mode-banner"
      className="fixed bottom-4 left-4 z-40 flex max-w-sm items-center gap-2 rounded-lg border border-amber-400/60 bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg"
    >
      <WifiOff className="h-4 w-4 shrink-0" />
      <span>
        Offline Mode — Lessons, visualisers &amp; practice work offline (YouTube links need internet).
      </span>
    </div>
  );
};
