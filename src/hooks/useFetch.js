import {useState, useEffect, useCallback} from 'react';

const useFetch = (fetchFn, immediate = true, deps = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchFn(...args);
      const result = res?.data?.data ?? res?.data ?? res;
      setData(result);
      return result;
    } catch (e) {
      const msg = e?.response?.data?.message || e?.message || 'Something went wrong';
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (immediate) execute();
  }, [immediate]); // eslint-disable-line react-hooks/exhaustive-deps

  return {data, loading, error, refetch: execute};
};

export default useFetch;
