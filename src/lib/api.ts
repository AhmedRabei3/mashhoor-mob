import Constants from "expo-constants";
import { Platform } from "react-native";
import { Storage } from "./storage";

function trimSlash(value: string) {
  return value.replace(/\/+$/, "");
}

function toApiBase(value: string | undefined, fallback: string) {
  const normalized = trimSlash(value?.trim() || "");
  if (!normalized) return fallback;
  return normalized.endsWith("/api") ? normalized : `${normalized}/api`;
}

const API_BASE_URL = toApiBase(
  process.env.EXPO_PUBLIC_API_URL,
  "https://barrow-beta.vercel.app/api",
);

const AUTH_BRIDGE_BASE_URL = toApiBase(
  process.env.EXPO_PUBLIC_AUTH_BRIDGE_URL,
  "",
);

const AUTH_REQUIRE_BRIDGE =
  process.env.EXPO_PUBLIC_AUTH_REQUIRE_BRIDGE === "true";

export const BASE_URL = API_BASE_URL;

function isLocalhostUrl(value: string) {
  return /https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(value);
}

function detectExpoDevHost() {
  const hostUri =
    (Constants.expoConfig as { hostUri?: string } | null)?.hostUri ||
    (
      Constants as unknown as {
        manifest2?: { extra?: { expoClient?: { hostUri?: string } } };
      }
    ).manifest2?.extra?.expoClient?.hostUri ||
    "" ||
    (
      Constants as unknown as {
        manifest?: { debuggerHost?: string };
      }
    ).manifest?.debuggerHost ||
    "";

  if (!hostUri) return null;
  const host = hostUri.split(":")[0];
  return host || null;
}

function toReachableBridgeUrlForNative(rawBridgeUrl: string) {
  if (Platform.OS === "web" || !isLocalhostUrl(rawBridgeUrl)) {
    return rawBridgeUrl;
  }

  const host = detectExpoDevHost();
  if (!host) return "";

  return rawBridgeUrl.replace(/localhost|127\.0\.0\.1/i, host);
}

function resolveBaseUrl(path: string) {
  const isMobileAuthPath = path.startsWith("/auth/mobile");
  const reachableBridgeUrl =
    toReachableBridgeUrlForNative(AUTH_BRIDGE_BASE_URL);

  if (isMobileAuthPath && AUTH_REQUIRE_BRIDGE && reachableBridgeUrl) {
    return reachableBridgeUrl;
  }
  return API_BASE_URL;
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: object;
  headers?: Record<string, string>;
  /** Skip attaching the Bearer token (e.g. for sign-in / sign-up). */
  skipAuth?: boolean;
};

function toErrorMessage(raw: string, status: number, path: string) {
  const compact = raw.trim().replace(/\s+/g, " ");
  if (compact) {
    return `HTTP ${status} on ${path}: ${compact.slice(0, 220)}`;
  }
  return `HTTP ${status} on ${path}`;
}

function parseRawResponse(raw: string, contentType: string) {
  if (!raw) return {};

  const expectsJson =
    contentType.includes("application/json") || contentType.includes("+json");

  if (expectsJson) {
    try {
      return JSON.parse(raw);
    } catch {
      throw new Error("Invalid JSON response from server");
    }
  }

  // Some backends omit content-type but still return JSON.
  try {
    return JSON.parse(raw);
  } catch {
    return { message: raw };
  }
}

async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = "GET", body, headers = {}, skipAuth = false } = options;

  const requestHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    "X-Client": "mashhoor-mobile",
    "X-Client-Version": "1",
    ...headers,
  };

  if (!skipAuth) {
    const session = await Storage.getSession();
    if (session?.access_token) {
      requestHeaders["Authorization"] = `Bearer ${session.access_token}`;
    }
  }

  const baseUrl = resolveBaseUrl(path);

  const isMobileAuthPath = path.startsWith("/auth/mobile");
  const effectiveBridgeUrl =
    toReachableBridgeUrlForNative(AUTH_BRIDGE_BASE_URL);

  let res: Response;
  try {
    res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: requestHeaders,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (isMobileAuthPath && AUTH_REQUIRE_BRIDGE) {
      const bridgeTarget =
        effectiveBridgeUrl || AUTH_BRIDGE_BASE_URL || "(not configured)";
      throw new Error(
        `Auth bridge unreachable: ${bridgeTarget}. Start your bridge backend or set EXPO_PUBLIC_AUTH_BRIDGE_URL to a reachable host.`,
      );
    }
    throw error;
  }

  const raw = await res.text();
  const contentType = res.headers.get("content-type")?.toLowerCase() || "";
  const data = parseRawResponse(raw, contentType);

  if (!res.ok) {
    throw new Error(toErrorMessage(raw, res.status, path));
  }

  return data as T;
}

export const api = {
  get: <T>(path: string, extraHeaders?: Record<string, string>) =>
    request<T>(path, { headers: extraHeaders }),

  post: <T>(
    path: string,
    body: object,
    options?: Pick<RequestOptions, "skipAuth" | "headers">,
  ) => request<T>(path, { method: "POST", body, ...options }),

  put: <T>(path: string, body: object) =>
    request<T>(path, { method: "PUT", body }),

  patch: <T>(path: string, body: object) =>
    request<T>(path, { method: "PATCH", body }),

  del: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};
