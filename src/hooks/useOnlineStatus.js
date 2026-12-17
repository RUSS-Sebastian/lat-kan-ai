import { useEffect, useState } from 'react';

/**
 * Automatically tracks real browser online/offline connectivity.
 * Also supports a silent `?offline=1` URL query parameter for stage demos
 * without cluttering the Home UI with developer toggles.
 */
export function useOnlineStatus() {
  const [browserOnline, setBrowserOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [urlOffline] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('offline') === '1';
  });

  useEffect(() => {
    const handleOnline = () => setBrowserOnline(true);
    const handleOffline = () => setBrowserOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return {
    isOnline: browserOnline && !urlOffline,
    browserOnline,
  };
}
