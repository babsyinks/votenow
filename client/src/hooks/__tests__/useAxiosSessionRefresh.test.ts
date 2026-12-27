import { act, renderHook, waitFor } from "@testing-library/react";
import axios, { type AxiosRequestConfig } from "axios";
import { useAxios } from "hooks/useAxios";
import { vi } from "vitest";

vi.mock("react-redux", () => ({ useDispatch: () => vi.fn() }));

const REFRESH_URL = "/api/v1/token/refresh";

/** Runs the real axios interceptors against a fake server whose access token has expired. */
describe("useAxios session refresh", () => {
  const originalAdapter = axios.defaults.adapter;
  let requests: AxiosRequestConfig[];

  const startServer = ({ canRefresh }: { canRefresh: boolean }) => {
    let signedIn = false;
    requests = [];
    axios.defaults.adapter = async (config) => {
      requests.push(config);
      const isRefresh = config.url === REFRESH_URL;
      if (isRefresh) signedIn = canRefresh;
      const status = signedIn ? 200 : isRefresh ? 403 : 401;
      const response = {
        data: { ok: signedIn },
        status,
        statusText: "",
        headers: {},
        config,
      };
      if (status === 200) return response;
      throw Object.assign(new Error(`status ${status}`), { config, response });
    };
  };

  const send = async () => {
    // Several hooks on one page each register an interceptor, as they do in the app.
    renderHook(() => useAxios());
    const { result } = renderHook(() => useAxios());
    await act(async () => {
      await result.current.triggerRequest({
        params: { method: "POST", url: "/api/v1/vote", data: { id: 1 } },
      });
    });
    return result;
  };

  afterEach(() => {
    axios.defaults.adapter = originalAdapter;
  });

  it("refreshes once and repeats the request with the same body", async () => {
    startServer({ canRefresh: true });
    const result = await send();

    await waitFor(() => expect(result.current.response).toEqual({ ok: true }));
    expect(result.current.error).toBeNull();
    expect(requests.map(({ url }) => url)).toEqual([
      "/api/v1/vote",
      REFRESH_URL,
      "/api/v1/vote",
    ]);
    expect(JSON.parse(requests[2].data)).toEqual({ id: 1 });
  });

  it("reports an error without looping when the refresh token has expired", async () => {
    startServer({ canRefresh: false });
    const result = await send();

    await waitFor(() => expect(result.current.error).not.toBeNull());
    expect(requests).toHaveLength(2);
  });
});
