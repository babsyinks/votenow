import { createQueueRunner } from "../../helpers/createQueueRunner";

jest.mock("../../utils/logger", () => ({ error: jest.fn() }));

describe("createQueueRunner", () => {
  /** A queue that can be added to, with a runner that handles one item at a time. */
  const createQueue = (...items: string[]) => {
    const handled: string[] = [];
    let busyCount = 0;
    const run = createQueueRunner(async () => {
      busyCount += 1;
      expect(busyCount).toBe(1);
      const item = items.shift();
      await Promise.resolve();
      busyCount -= 1;
      if (!item) return false;
      if (item === "broken") throw new Error("No database");
      handled.push(item);
      return true;
    });
    return { items, handled, run };
  };

  it("handles every item once, however often it is started", async () => {
    const { handled, run } = createQueue("a", "b", "c");
    await Promise.all([run(), run(), run()]);
    expect(handled).toEqual(["a", "b", "c"]);
  });

  it("handles items that are added while it is busy or after it stopped", async () => {
    const { items, handled, run } = createQueue("a");
    const busy = run();
    items.push("b");
    await Promise.all([busy, run()]);
    items.push("c");
    await run();
    expect(handled).toEqual(["a", "b", "c"]);
  });

  it("tries again a minute after something went wrong", async () => {
    jest.useFakeTimers();
    const { handled, run } = createQueue("a", "broken", "b");
    await run();
    expect(handled).toEqual(["a"]);
    await jest.advanceTimersByTimeAsync(60 * 1000);
    expect(handled).toEqual(["a", "b"]);
    jest.useRealTimers();
  });
});
