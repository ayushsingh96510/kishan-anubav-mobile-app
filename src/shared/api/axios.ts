import { envConfig } from "@/config";
import { useAuthStore } from "@/features/auth/store/auth.store";
import i18n from "@/i18n";
import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

import { endPoints } from "./endpoints";
import queryClient from "./queryClient";

const REFRESH_TOKEN_KEY = "refreshToken";

const AUTH_NO_REFRESH_PATHS = [
  endPoints.AUTH.REFRESH_TOKEN.url,
  endPoints.AUTH.SEND_OTP.url,
  endPoints.AUTH.VERIFY_OTP.url,
  endPoints.AUTH.LOGIN.url,
  endPoints.AUTH.REGISTER.url,
];

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

type RefreshApiResponse = {
  data?: {
    tokens?: {
      accessToken?: string;
      refreshToken?: string;
    };
  };
};

type ErrorResponsePayload = {
  message?: string;
};

const nodeApi = axios.create({
  baseURL: envConfig.nodeApiBaseUrl,
  timeout: 30 * 1000,
});

// Separate client without interceptors so refresh requests never re-enter the 401 handler.
const refreshApi = axios.create({
  baseURL: envConfig.nodeApiBaseUrl,
  timeout: 30 * 1000,
});

const api = axios.create({
  baseURL: envConfig.aiApiBaseUrl,
  timeout: 60 * 1000,
});

const tokenRefreshListeners = new Set<(accessToken: string) => void>();
const logoutListeners = new Set<() => void>();

let inFlightRefreshPromise: Promise<string | null> | null = null;

async function getStoredRefreshToken(): Promise<string | null> {
  if (Platform.OS === "web") {
    return typeof localStorage !== "undefined" ? localStorage.getItem(REFRESH_TOKEN_KEY) : null;
  }
  return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
}

async function setStoredRefreshToken(token: string): Promise<void> {
  if (Platform.OS === "web") {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(REFRESH_TOKEN_KEY, token);
    }
    return;
  }
  await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
}

async function clearStoredRefreshToken(): Promise<void> {
  if (Platform.OS === "web") {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(REFRESH_TOKEN_KEY);
    }
    return;
  }
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
}

export function subscribeToTokenRefresh(listener: (accessToken: string) => void): () => void {
  tokenRefreshListeners.add(listener);
  return () => {
    tokenRefreshListeners.delete(listener);
  };
}

export function subscribeToSessionLogout(listener: () => void): () => void {
  logoutListeners.add(listener);
  return () => {
    logoutListeners.delete(listener);
  };
}

/**
 * Clears persisted refresh token, Zustand auth state, React Query cache, and notifies listeners.
 */
export async function clearAuthenticatedSession(): Promise<void> {
  await clearStoredRefreshToken();
  queryClient.clear();
  useAuthStore.getState().logout();
  logoutListeners.forEach((listener) => listener());
}

/**
 * Refreshes the JWT pair once for any concurrent callers (REST 401s or Socket.IO auth errors).
 */
export async function refreshAccessToken(): Promise<string | null> {
  if (inFlightRefreshPromise) {
    return inFlightRefreshPromise;
  }

  inFlightRefreshPromise = (async () => {
    try {
      const storedRefreshToken = await getStoredRefreshToken();
      if (!storedRefreshToken) {
        await clearAuthenticatedSession();
        return null;
      }

      const response = await refreshApi.request<RefreshApiResponse>({
        url: endPoints.AUTH.REFRESH_TOKEN.url,
        method: endPoints.AUTH.REFRESH_TOKEN.method,
        data: { refreshToken: storedRefreshToken },
      });

      const tokens = response.data?.data?.tokens;
      const newAccessToken = tokens?.accessToken;
      const newRefreshToken = tokens?.refreshToken;

      if (!newAccessToken || !newRefreshToken) {
        await clearAuthenticatedSession();
        return null;
      }

      // Guard against resurrecting a session if the user logged out while refresh was in flight.
      if (!useAuthStore.getState().isAuthenticated) {
        return null;
      }

      await setStoredRefreshToken(newRefreshToken);
      useAuthStore.getState().setAccessToken(newAccessToken);
      tokenRefreshListeners.forEach((listener) => listener(newAccessToken));
      return newAccessToken;
    } catch {
      await clearAuthenticatedSession();
      return null;
    } finally {
      inFlightRefreshPromise = null;
    }
  })();

  return inFlightRefreshPromise;
}

function shouldAttemptRefresh(config?: RetryableRequestConfig): config is RetryableRequestConfig {
  if (!config || config._retry) {
    return false;
  }
  const url = config.url ?? "";
  return !AUTH_NO_REFRESH_PATHS.some((path) => url.includes(path));
}

function extractAxiosErrorMessage(error: AxiosError<ErrorResponsePayload>): string {
  const data = error.response?.data;
  if (data && typeof data === "object" && typeof data.message === "string" && data.message.trim()) {
    return data.message;
  }
  return error.message || "An unknown error occurred";
}

// Add a response interceptor
api.interceptors.response.use(
  function (response) {
    // Any status code that lie within the range of 2xx cause this function to trigger
    // Do something with response data
    return response.data;
  },
  function (error) {
    console.log("[Axios] API Error:", JSON.stringify(error));
    // Any status codes that falls outside the range of 2xx cause this function to trigger
    // Do something with response error
    throw error.response?.data.message || error.message || "An unknown error occurred";
  }
);

// adding bearer token to nodeApi requests
nodeApi.interceptors.request.use(
  (config) => {
    config.headers["Accept-Language"] = i18n.resolvedLanguage;
    const accessToken = useAuthStore.getState().accessToken;

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  }
);

nodeApi.interceptors.response.use(
  function (response) {
    // Any status code that lie within the range of 2xx cause this function to trigger
    // Do something with response data
    return response.data;
  },
  async function (error: AxiosError<ErrorResponsePayload>) {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (error.response?.status === 401 && shouldAttemptRefresh(originalRequest)) {
      originalRequest._retry = true;
      const nextAccessToken = await refreshAccessToken();

      if (nextAccessToken) {
        originalRequest.headers.set("Authorization", `Bearer ${nextAccessToken}`);
        return nodeApi(originalRequest);
      }
    }

    console.log("API Error:", error.response?.data);
    console.log("AXIOS ERROR");
    console.log("message:", error.message);
    console.log("code:", error.code);
    console.log("response:", error.response);
    console.log("request:", !!error.request);
    console.log("toJSON:", JSON.stringify(error.toJSON?.(), null, 2));

    throw new Error(extractAxiosErrorMessage(error));
  }
);

export default api;

export { nodeApi };
