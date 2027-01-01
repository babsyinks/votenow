import axios, {
  AxiosRequestConfig,
  AxiosResponse,
  CancelTokenSource,
} from "axios";
import { useState, useRef, useEffect, useCallback } from "react";
import { useDispatch } from "react-redux";

interface ErrorState {
  message: string;
  /** Tells apart errors that need their own handling, such as "NOT_A_VOTER". Most have none. */
  code?: string;
}

/** What a failed request may say about itself. The server puts its message in one of two places. */
interface RequestError {
  message?: string;
  response?: {
    data?: { message?: string; error?: { message?: string; code?: string } };
  };
}

interface TriggerRequestArgs {
  params: AxiosRequestConfig;
  useDefaultJsonHeader?: boolean;
}

export interface UseAxiosReturn<T = unknown> {
  response: T | null;
  error: ErrorState | null;
  triggerRequest: (args: TriggerRequestArgs) => Promise<T | null>;
  clearError: () => void;
}

export const useAxios = <T = unknown>(): UseAxiosReturn<T> => {
  const [response, setResponse] = useState<T | null>(null);
  const [error, setError] = useState<ErrorState | null>(null);
  const dispatch = useDispatch();

  const cancelSourceRef = useRef<CancelTokenSource | null>(null);

  // Axios defaults
  axios.defaults.withCredentials = true;
  // axios.defaults.baseURL = "https://votingapp-pmev.onrender.com";

  // Axios interceptors
  (function addResponseInterceptors() {
    axios.interceptors.response.use(
      (res) => res,
      async (err) => {
        const originalRequest = err.config;

        // Don't retry if it's a login request or already retried or a refresh attempt
        const dontRetryList = [
          "/api/v1/auth/signin",
          "/api/v1/token/refresh",
          "/api/v1/voter/signin",
        ];
        if (
          err.response?.status === 401 &&
          !originalRequest._retry &&
          !dontRetryList.some((path: string) =>
            originalRequest.url.includes(path),
          )
        ) {
          originalRequest._retry = true;
          try {
            await axios.post("/api/v1/token/refresh");
            // We only want to retry once to prevent infinite retries.
            return axios(originalRequest);
          } catch (refreshError) {
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(err);
      },
    );
  })();

  /**
   * Handles API requests for the application using axios.
   */
  const triggerRequest = useCallback(
    async ({
      params,
      useDefaultJsonHeader = true,
    }: TriggerRequestArgs): Promise<T | null> => {
      initCancelToken();
      dispatch({ type: "loader/pending" });
      const axiosParams = getHeaders({ params, useDefaultJsonHeader });
      try {
        const result = await makeRequest(axiosParams);
        setResponse(result.data);
        setError(null);
        dispatch({ type: "loader/fulfilled" });
        return result.data;
      } catch (err) {
        handleErrorsByType(err);
        setResponse(null);
        return null;
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dispatch],
  );

  const initCancelToken = () => {
    // Cancel any previous request
    cancelExistingToken("Operation canceled due to new request.");
    // Create a new cancel token
    cancelSourceRef.current = axios.CancelToken.source();
  };

  const cancelExistingToken = (message: string) => {
    if (cancelSourceRef.current) {
      cancelSourceRef.current.cancel(message);
    }
  };

  const getHeaders = ({
    params,
    useDefaultJsonHeader,
  }: TriggerRequestArgs["params"] & { useDefaultJsonHeader?: boolean }) => {
    let axiosHeaders: Partial<AxiosRequestConfig> = {};
    if (useDefaultJsonHeader) {
      // Set the most common headers used in the application so it is not set multiple times
      axiosHeaders = {
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      };
    }
    return { ...axiosHeaders, ...params };
  };

  const makeRequest = async (
    params: AxiosRequestConfig,
  ): Promise<AxiosResponse<T>> => {
    if (!cancelSourceRef.current) {
      throw new Error("Cancel token not initialized");
    }
    return axios.request<T>({
      cancelToken: cancelSourceRef.current.token,
      ...params,
    });
  };

  const handleErrorsByType = (err: unknown) => {
    if (axios.isCancel(err)) {
      console.warn("Request canceled:", err.message);
    } else {
      const requestError = err as RequestError;
      const message =
        requestError.response?.data?.error?.message ||
        requestError.response?.data?.message ||
        requestError.message ||
        "Something went wrong";
      setError({ message, code: requestError.response?.data?.error?.code });
      dispatch({ type: "loader/rejected" });
    }
  };

  const clearError = () => {
    setError(null);
  };

  // Cancel request on unmount
  useEffect(() => {
    return () => {
      cancelExistingToken("Component unmounted.");
    };
  }, []);

  return { response, error, triggerRequest, clearError };
};
