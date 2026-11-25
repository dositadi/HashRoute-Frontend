import type { Token } from "./types";

/**
 * Where tokens live is the app's decision, not the SDK's.
 * The web app implements this with memory + localStorage/sessionStorage.
 */
export interface TokenStore {
  get(): Token | null;
  set(token: Token): void;
  clear(): void;
}
