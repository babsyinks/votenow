import { act, renderHook } from "@testing-library/react";
import { usePending } from "hooks/usePending";

/** A promise that is settled by the test. */
const createTask = () => {
  let resolve!: (value: string) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<string>((onResolve, onReject) => {
    resolve = onResolve;
    reject = onReject;
  });
  return { promise, resolve, reject };
};

describe("usePending", () => {
  it("is pending until the task is done, and passes its result on", async () => {
    const { result } = renderHook(() => usePending());
    const task = createTask();
    expect(result.current.isPending).toBe(false);

    let tracked!: Promise<string>;
    act(() => {
      tracked = result.current.track(task.promise);
    });
    expect(result.current.isPending).toBe(true);

    await act(async () => task.resolve("done"));
    expect(result.current.isPending).toBe(false);
    await expect(tracked).resolves.toBe("done");
  });

  it("is no longer pending after a task fails", async () => {
    const { result } = renderHook(() => usePending());
    const task = createTask();

    await act(async () => {
      const tracked = result.current.track(task.promise);
      task.reject(new Error("failed"));
      await expect(tracked).rejects.toThrow("failed");
    });
    expect(result.current.isPending).toBe(false);
  });

  it("is pending until every task is done", async () => {
    const { result } = renderHook(() => usePending());
    const first = createTask();
    const second = createTask();
    act(() => {
      void result.current.track(first.promise);
      void result.current.track(second.promise);
    });

    await act(async () => first.resolve("first"));
    expect(result.current.isPending).toBe(true);
    await act(async () => second.resolve("second"));
    expect(result.current.isPending).toBe(false);
  });

  it("passes on what isn't a promise without being pending", async () => {
    const { result } = renderHook(() => usePending());
    await expect(result.current.track("done")).resolves.toBe("done");
    expect(result.current.isPending).toBe(false);
  });
});
