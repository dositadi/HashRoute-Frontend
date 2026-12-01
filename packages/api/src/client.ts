import { ApiError } from "./errors";
import type { TokenStore } from "./token-store";
import type {
  CreateLinkPayload,
  ErrorBody,
  ErrorCode,
  Health,
  Link,
  LoginPayload,
  Profile,
  Registered,
  RegisterPayload,
  Token,
} from "./types";

export type ClientOptions = {
  /** API origin without a trailing slash, e.g. https://hashroute.onrender.com */
  baseUrl: string;
  tokens: TokenStore;
  /** Called once a signed-in session can't be recovered (refresh failed, or a 401 other than token_expired). */
  onSessionExpired?: () => void;
  /** Refresh proactively when the access token expires within this window. Default 30 s. */
  refreshLeewayMs?: number;
  fetch?: typeof fetch;
  now?: () => number;
};

type Method = "GET" | "POST";
type RequestOptions = { body?: unknown; auth?: boolean };

const TRANSIENT: ReadonlySet<ErrorCode> = new Set(["network_error", "timeout", "service_unavailable"]);

export function createClient(options: ClientOptions) {
  const { baseUrl, tokens, onSessionExpired } = options;
  const leeway = options.refreshLeewayMs ?? 30_000;
  const now = options.now ?? Date.now;
  const doFetch = options.fetch ?? globalThis.fetch.bind(globalThis);

  /** Single-flight: every caller that needs a refresh awaits this same promise. */
  let refreshing: Promise<Token> | null = null;

  async function send(
    method: Method,
    path: string,
    init: { body?: unknown; accessToken?: string; headers?: Record<string, string> } = {},
  ): Promise<Response> {
    const headers = new Headers(init.headers);
    headers.set("Accept", "application/json");
    if (init.body !== undefined) headers.set("Content-Type", "application/json");
    if (init.accessToken) headers.set("Authorization", `Bearer ${init.accessToken}`);
    try {
      return await doFetch(`${baseUrl}${path}`, {
        method,
        headers,
        body: init.body === undefined ? null : JSON.stringify(init.body),
      });
    } catch {
      throw new ApiError(0, "network_error", "Could not reach the HashRoute API.");
    }
  }

  async function parse<T>(res: Response): Promise<T> {
    // 204 has no body: never call res.json() on it.
    if (res.status === 204) return undefined as T;
    const json: unknown = await res.json().catch(() => undefined);
    if (res.ok) {
      if (isObject(json) && "data" in json) return json.data as T;
      throw new ApiError(res.status, "internal_error", "The API answered without a data envelope.");
    }
    if (isErrorEnvelope(json)) {
      const { code, message, details } = json.error;
      throw new ApiError(res.status, code, message, details);
    }
    throw new ApiError(res.status, fallbackCode(res.status), res.statusText || "Request failed.");
  }

  function endSession(): void {
    tokens.clear();
    onSessionExpired?.();
  }

  function refresh(): Promise<Token> {
    refreshing ??= (async () => {
      const current = tokens.get();
      if (!current?.refresh_token) throw new ApiError(401, "missing_token", "No refresh token.");
      const res = await send("POST", "/tiny/v1/auth/rotate-refresh", {
        headers: { "X-Refresh": current.refresh_token },
      });
      const token = await parse<Token>(res);
      tokens.set(token);
      return token;
    })().finally(() => {
      refreshing = null;
    });
    return refreshing;
  }

  /** Refresh, but turn an unrecoverable failure into a logout. Being offline is not a logout. */
  async function refreshOrEnd(): Promise<Token> {
    try {
      return await refresh();
    } catch (error) {
      if (!(error instanceof ApiError && TRANSIENT.has(error.code))) endSession();
      throw error;
    }
  }

  async function validAccessToken(): Promise<string> {
    const current = tokens.get();
    if (!current) throw new ApiError(401, "missing_token", "Not signed in.");
    const expiresAt = Date.parse(current.expires_at);
    const expiringSoon = !current.access_token || Number.isNaN(expiresAt) || expiresAt - now() < leeway;
    return expiringSoon ? (await refreshOrEnd()).access_token : current.access_token;
  }

  async function request<T>(method: Method, path: string, { body, auth = false }: RequestOptions = {}) {
    if (!auth) return parse<T>(await send(method, path, { body }));

    const usedToken = await validAccessToken();
    const res = await send(method, path, { body, accessToken: usedToken });
    if (res.status !== 401) return parse<T>(res);

    const error = await parse<never>(res).catch((e: unknown) => e);
    if (!(error instanceof ApiError) || error.code !== "token_expired") {
      endSession();
      throw error;
    }

    // Another request may already have rotated the token while this one was in flight.
    const latest = tokens.get();
    const retryToken =
      latest?.access_token && latest.access_token !== usedToken
        ? latest.access_token
        : (await refreshOrEnd()).access_token;

    // Replay once. A second 401 means the session really is gone.
    const retry = await send(method, path, { body, accessToken: retryToken });
    if (retry.status === 401) {
      endSession();
    }
    return parse<T>(retry);
  }

  return {
    health: () => request<Health>("GET", "/"),
    auth: {
      register: (payload: RegisterPayload) =>
        request<Registered>("POST", "/tiny/v1/auth/register", { body: payload }),
      login: (payload: LoginPayload) => request<Token>("POST", "/tiny/v1/auth/login", { body: payload }),
      refresh: () => refresh(),
      me: () => request<Profile>("GET", "/tiny/v1/auth/me", { auth: true }),
    },
    links: {
      create: (payload: CreateLinkPayload) =>
        request<Link>("POST", "/tiny/v1/links", { body: payload, auth: true }),
      list: () => request<Link[]>("GET", "/tiny/v1/links", { auth: true }),
      get: (id: string) => request<Link>("GET", `/tiny/v1/links/${encodeURIComponent(id)}`, { auth: true }),
      deactivate: (id: string) =>
        request<void>("POST", `/tiny/v1/links/${encodeURIComponent(id)}/deactivate`, { auth: true }),
    },
  };
}

export type ApiClient = ReturnType<typeof createClient>;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isErrorEnvelope(value: unknown): value is { error: ErrorBody } {
  return (
    isObject(value) &&
    isObject(value.error) &&
    typeof value.error.code === "string" &&
    typeof value.error.message === "string"
  );
}

function fallbackCode(status: number): ErrorCode {
  switch (status) {
    case 401:
      return "invalid_token";
    case 404:
      return "not_found";
    case 405:
      return "method_not_allowed";
    case 415:
      return "unsupported_media_type";
    case 503:
      return "service_unavailable";
    case 504:
      return "timeout";
    default:
      return "internal_error";
  }
}
