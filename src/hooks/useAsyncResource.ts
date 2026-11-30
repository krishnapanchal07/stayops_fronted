import { useCallback, useEffect, useState } from 'react';

export type AsyncStatus = 'loading' | 'success' | 'error';

export function useAsyncResource<T>(loader: () => Promise<T>, { keepPreviousData = false, paused = false } = {}) {
  const [data, setData] = useState<T | null>(null);
  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const [requestId, setRequestId] = useState(0);
  const [loadedBy, setLoadedBy] = useState<{ loader: () => Promise<T>; requestId: number } | null>(
    null,
  );

  const reload = useCallback(() => {
    setStatus('loading');
    setError(null);
    setRequestId((current) => current + 1);
  }, []);

  useEffect(() => {
    if (paused) return;
    let cancelled = false;

    loader()
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setStatus('success');
        setLoadedBy({ loader, requestId });
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        if (!keepPreviousData) setData(null);
        setStatus('error');
        setError(cause instanceof Error ? cause.message : 'Unable to load this section.');
        setLoadedBy({ loader, requestId });
      });

    return () => {
      cancelled = true;
    };
  }, [keepPreviousData, loader, paused, requestId]);

  const current = !paused && loadedBy?.loader === loader && loadedBy.requestId === requestId;
  const pending = !current || status === 'loading';
  return {
    data: current || keepPreviousData ? data : null,
    status: current ? status : ('loading' as AsyncStatus),
    isRefreshing: keepPreviousData && pending && data !== null,
    error: current ? error : null,
    reload,
  };
}
