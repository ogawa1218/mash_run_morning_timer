import { useEffect, useRef } from 'react';

interface WakeLockSentinelLike {
  release: () => Promise<void>;
  addEventListener: (type: 'release', listener: () => void) => void;
}

interface WakeLockNavigator {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinelLike>;
  };
}

export const useWakeLock = (enabled: boolean): void => {
  const ref = useRef<WakeLockSentinelLike | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const nav = navigator as Navigator & WakeLockNavigator;
    if (!nav.wakeLock) return;

    let cancelled = false;
    const acquire = async () => {
      try {
        const sentinel = await nav.wakeLock!.request('screen');
        if (cancelled) {
          void sentinel.release();
          return;
        }
        ref.current = sentinel;
        sentinel.addEventListener('release', () => {
          if (ref.current === sentinel) ref.current = null;
        });
      } catch {
        // ignore
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible' && !ref.current) {
        void acquire();
      }
    };

    void acquire();
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      if (ref.current) {
        void ref.current.release();
        ref.current = null;
      }
    };
  }, [enabled]);
};
