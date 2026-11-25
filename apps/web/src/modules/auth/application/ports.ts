import type { Result } from "@/shared/kernel/result";
import type { Credentials, Registration } from "../domain/credentials";
import type { AuthError } from "../domain/errors";
import type { Profile } from "../domain/profile";
import type { SessionTokens } from "../domain/session";

/** What the auth use cases need from the outside world. Infrastructure provides the implementations. */
export interface AuthGateway {
  register(input: Registration): Promise<Result<void, AuthError>>;
  signIn(credentials: Credentials): Promise<Result<SessionTokens, AuthError>>;
  currentProfile(): Promise<Result<Profile, AuthError>>;
}

export interface SessionStore {
  /** `remember: false` means the session ends when the browser tab closes. */
  start(tokens: SessionTokens, options: { remember: boolean }): void;
  end(): void;
  isActive(): boolean;
}
