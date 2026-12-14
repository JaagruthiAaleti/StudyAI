import { useCallback, useEffect, useState } from "react";

function useFetch(fetcher) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [requestNumber, setRequestNumber] = useState(0);

  const refetch = useCallback(() => {
    setRequestNumber((currentRequest) => currentRequest + 1);
  }, []);

  useEffect(() => {
    let isCurrentRequest = true;
    setLoading(true);
    setError(null);

    Promise.resolve()
      .then(fetcher)
      .then((result) => {
        if (isCurrentRequest) {
          setData(result);
        }
      })
      .catch((fetchError) => {
        if (isCurrentRequest) {
          setError(
            fetchError instanceof Error
              ? fetchError
              : new Error(String(fetchError)),
          );
        }
      })
      .finally(() => {
        if (isCurrentRequest) {
          setLoading(false);
        }
      });

    return () => {
      isCurrentRequest = false;
    };
  }, [fetcher, requestNumber]);

  return { data, loading, error, refetch };
}

export default useFetch;
