import { type ApiClient, isApiError, type Token, type Profile as WireProfile } from "@hashroute/api";
import { err, ok, type Result } from "@/shared/kernel/result";
import type { AuthGateway } from "../application/ports";
import type { AuthField } from "../domain/credentials";
import type { AuthError } from "../domain/errors";
import type { Profile } from "../domain/profile";
import type { SessionTokens } from "../domain/session";

/** Adapter: AuthGateway over HTTP. Converts wire DTOs to domain objects and ApiError to AuthError. */
export function createHttpAuthGateway(api: ApiClient): AuthGateway {
  return {
    register: (input) =>
      attempt(async () => {
        await api.auth.register(input);
      }),
    signIn: (credentials) => attempt(async () => toSessionTokens(await api.auth.login(credentials))),
    currentProfile: () => attempt(async () => toProfile(await api.auth.me())),
  };
}

async function attempt<T>(run: () => Promise<T>): Promise<Result<T, AuthError>> {
  try {
    return ok(await run());
  } catch (error) {
    return err(toAuthError(error));
  }
}

const toSessionTokens = (t: Token): SessionTokens => ({
  accessToken: t.access_token,
  refreshToken: t.refresh_token,
  expiresAt: new Date(t.expires_at),
});

const toProfile = (p: WireProfile): Profile => ({
  id: p.id,
  name: p.name,
  email: p.email,
  memberSince: new Date(p.created_at),
});

const FIELDS: readonly AuthField[] = ["name", "email", "password"];

/** Server messages are lowercase ("email is not valid"); make them read like sentences. */
const sentence = (s: string) => {
  const text = s.charAt(0).toUpperCase() + s.slice(1);
  return /[.!?]$/.test(text) ? text : `${text}.`;
};

export function toAuthError(error: unknown): AuthError {
  if (!isApiError(error)) {
    return {
      kind: "unexpected",
      code: "unknown",
      message: error instanceof Error ? error.message : String(error),
    };
  }
  switch (error.code) {
    case "invalid_credentials":
      return { kind: "invalid_credentials" };
    case "email_taken":
      return { kind: "email_taken" };
    case "validation_failed": {
      const fields: Partial<Record<AuthField, string>> = {};
      for (const field of FIELDS) {
        const first = error.details?.[field]?.[0];
        if (first) fields[field] = sentence(first);
      }
      return { kind: "validation", fields };
    }
    case "missing_token":
    case "invalid_token":
    case "token_expired":
      return { kind: "session_expired" };
    default:
      return error.isTransient
        ? { kind: "unavailable", code: error.code }
        : { kind: "unexpected", code: error.code, message: error.message };
  }
}
