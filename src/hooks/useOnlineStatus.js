import { useEffect, useState } from 'react';

/**
 * Tracks browser online/offline connectivity and supports a manual demo toggle
 * so teammates/judges can test Offline Fallback Mode even when venue Wi-Fi is on.
 */
export function useOnlineStatus() {
  const [browserOnline, setBrowserOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [forceOffline, setForceOffline] = useState(false);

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
    isOnline: browserOnline && !forceOffline,
    browserOnline,
    forceOffline,
    setForceOffline,
  };
}
