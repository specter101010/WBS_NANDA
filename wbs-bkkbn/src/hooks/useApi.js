import { useState, useCallback, useEffect } from 'react';

/**
 * Hook generik: panggil API secara manual
 *
 * const { data, loading, error, execute } = useApi(pengaduanApi.getAll);
 * const result = await execute({ status: 'Baru' });
 */
export const useApi = (apiFn) => {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const res    = await apiFn(...args);
      const result = res.data?.data ?? res.data;
      setData(result);
      return result;
    } catch (err) {
      const msg = err.message || 'Terjadi kesalahan';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFn]);

  const reset = () => { setData(null); setError(null); };

  return { data, loading, error, execute, setData, reset };
};

/**
 * Hook fetch otomatis saat mount + saat deps berubah
 *
 * const { data, loading, error, refetch } = useFetch(dashboardApi.getStats);
 * const { data } = useFetch(() => pengaduanApi.getAll({ status }), [status]);
 */
export const useFetch = (apiFn, deps = []) => {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res    = await apiFn();
      const result = res.data?.data ?? res.data;
      setData(result);
      return result;
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, error, refetch: fetch, setData };
};
