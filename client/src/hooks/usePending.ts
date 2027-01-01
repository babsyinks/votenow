import { useCallback, useState } from "react";

/**
 * Tells whether something a button started is still going, so that the button can show it. Pass
 * what it started to `track`, which resolves to the same result. Anything that isn't a promise is
 * done already, so it is only passed on.
 */
export const usePending = () => {
  const [pendingCount, setPendingCount] = useState(0);

  const track = useCallback(async <T>(task: T | Promise<T>): Promise<T> => {
    if (!(task instanceof Promise)) return task;
    setPendingCount((count) => count + 1);
    try {
      return await task;
    } finally {
      setPendingCount((count) => count - 1);
    }
  }, []);

  return { isPending: pendingCount > 0, track };
};
