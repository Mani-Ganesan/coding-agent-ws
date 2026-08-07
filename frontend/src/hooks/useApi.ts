import { useMemo } from 'react';
import { createApiClient } from '../api/client';
import { useAppContext } from '../context/AppContext';

/**
 * Returns an API client bound to the current apiBase from context.
 * Re-creates the client whenever apiBase changes, so effects that list
 * `api` as a dependency will automatically re-fetch.
 */
export function useApi() {
  const { apiBase } = useAppContext();
  return useMemo(() => createApiClient(apiBase), [apiBase]);
}
