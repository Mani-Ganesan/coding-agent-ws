import { createContext, useContext } from 'react';

export interface AppContextValue {
  /** Resolved backend base URL — editable by the user via the ApiBaseBar */
  apiBase: string;
  setApiBase: (base: string) => void;

  /**
   * Monotonically incrementing integer.  Components that fetch shared
   * resources (summary counts, issue list) watch this value; mutations
   * (create issue, change status) call triggerRefresh() to invalidate them.
   */
  refreshKey: number;
  triggerRefresh: () => void;
}

export const AppContext = createContext<AppContextValue>({
  apiBase: '',
  setApiBase: () => undefined,
  refreshKey: 0,
  triggerRefresh: () => undefined,
});

export function useAppContext(): AppContextValue {
  return useContext(AppContext);
}
