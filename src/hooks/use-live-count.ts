import { useState, useEffect, useCallback } from 'react';

// Tarayıcıda oturum ID'sini yönet
const getSessionId = () => {
  if (typeof window === 'undefined') return '';
  let id = sessionStorage.getItem('v-id');
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem('v-id', id);
  }
  return id;
};

export function useLiveCount(username: string, intervalMs = 10000) {
  const [count, setCount] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const sessionId = useState(getSessionId)[0];

  const fetchCount = useCallback(async () => {
    try {
      // İlk açılışta loading göster, sonrakilerde gösterme (arkaplanda yenile)
      if (count === null) setIsLoading(true);
      
      const res = await fetch('/api/widgets/live-viewers', {
        method: 'POST',
        body: JSON.stringify({ username, sessionId }),
        headers: { 'Content-Type': 'application/json' },
      });
      
      if (res.ok) {
        const data = await res.json();
        setCount(data.count);
      }
    } catch (error) {
      console.error("Live count fetch error:", error);
    } finally {
      setIsLoading(false);
    }
  }, [username, sessionId, count]);

  useEffect(() => {
    fetchCount();
    const intervalId = setInterval(fetchCount, intervalMs);
    
    // Tarayıcı sekmesi görünür olduğunda anında tetikle (Modern UX)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') fetchCount();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [fetchCount, intervalMs]);

  return { count, isLoading };
}
