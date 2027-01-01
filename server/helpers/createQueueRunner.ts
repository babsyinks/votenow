import logger from "../utils/logger";

const RETRY_DELAY = 60 * 1000;

/**
 * Makes a function that works through a queue, one item at a time, until nothing is left. Calling
 * it while it is busy makes it look for new items before it stops. If an item throws, for example
 * because the database can't be reached, it tries again a minute later.
 *
 * @param handleNext Handles the next item. Resolves to false when there was none.
 */
export const createQueueRunner = (handleNext: () => Promise<boolean>) => {
  let running: Promise<void> | null = null;
  let hasNewItems = false;

  const work = async (): Promise<void> => {
    try {
      while (hasNewItems) {
        hasNewItems = false;
        while (await handleNext());
      }
    } catch (error) {
      logger.error("Stopped working through a queue", error);
      setTimeout(() => void run(), RETRY_DELAY).unref();
    }
    // Set here rather than when the promise settles, so that no later call is missed.
    running = null;
  };

  const run = (): Promise<void> => {
    hasNewItems = true;
    running ??= work();
    return running;
  };
  return run;
};

export default createQueueRunner;
