import type { Token, TokenStore } from "@hashroute/api";
import type { SessionStore } from "../application/ports";
import type { SessionTokens } from "../domain/session";

/*
 * Where tokens live (Web Frontend Rules §3.4):
 * - The access token stays in memory only.
 * - The refresh token is persisted so a reload keeps you signed in:
 *     "Keep me signed in" on  → localStorage (survives closing the browser)
 *     "Keep me signed in" off → sessionStorage (gone when the tab closes)
 * After a reload there is no access token, so the SDK refreshes before the first request.
 *
 * Trade-off: script injected into the page could read the refresh token. Hence the strict CSP and
 * no dangerouslySetInnerHTML. Before a public launch this moves to an HttpOnly cookie (backend item).
 */

const KEY = "hr-session";

type Persisted = { refresh_token: string };

export type SessionStorages = { local: Storage | null; session: Storage | null };

/** Storage can throw (private mode, blocked cookies). Treat that as "no storage". */
function safe(get: () => Storage): Storage | null {
  try {
    return get();
  } catch {
    return null;
  }
}

export const browserStorages = (): SessionStorages => ({
  local: safe(() => window.localStorage),
  session: safe(() => window.sessionStorage),
});

function read(storage: Storage | null): Persisted | null {
  try {
    const raw = storage?.getItem(KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (typeof value === "object" && value !== null && "refresh_token" in value) {
      const token = (value as { refresh_token: unknown }).refresh_token;
      if (typeof token === "string" && token) return { refresh_token: token };
    }
  } catch {
    // Corrupt or unreadable entry: treat as signed out.
  }
  return null;
}

function write(storage: Storage | null, value: Persisted | null): void {
  try {
    if (value) storage?.setItem(KEY, JSON.stringify(value));
    else storage?.removeItem(KEY);
  } catch {
    // Quota or blocked storage: the session still works until the tab closes.
  }
}

export function createBrowserSessionStore(storages: SessionStorages = browserStorages()) {
  const fromLocal = read(storages.local);
  const fromSession = fromLocal ? null : read(storages.session);
  let remember = fromLocal !== null;
  let memory: Token | null = (() => {
    const persisted = fromLocal ?? fromSession;
    // Expired on purpose: forces a refresh before the first authenticated request.
    return persisted
      ? { access_token: "", refresh_token: persisted.refresh_token, expires_at: new Date(0).toISOString() }
      : null;
  })();

  function persist(token: Token | null): void {
    const keep = token ? { refresh_token: token.refresh_token } : null;
    write(storages.local, remember ? keep : null);
    write(storages.session, remember ? null : keep);
  }

  /** The SDK's view: it reads tokens and saves rotated ones. */
  const tokenStore: TokenStore = {
    get: () => memory,
    set(token) {
      memory = token;
      persist(token);
    },
    clear() {
      memory = null;
      persist(null);
    },
  };

  /** The application's view: start or end a session. */
  const sessionStore: SessionStore = {
    start(tokens: SessionTokens, options) {
      remember = options.remember;
      tokenStore.set({
        access_token: tokens.accessToken,
        refresh_token: tokens.refreshToken,
        expires_at: tokens.expiresAt.toISOString(),
      });
    },
    end: () => tokenStore.clear(),
    isActive: () => memory !== null,
  };

  return { tokenStore, sessionStore };
}
