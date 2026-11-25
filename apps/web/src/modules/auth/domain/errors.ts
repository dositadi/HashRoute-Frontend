import type { AuthField } from "./credentials";

/** Every way an auth action can fail, in the domain's words. Screens decide how to say it. */
export type AuthError =
  | { kind: "invalid_credentials" }
  | { kind: "email_taken" }
  | { kind: "validation"; fields: Partial<Record<AuthField, string>> }
  | { kind: "session_expired" }
  | { kind: "unavailable"; code: string }
  | { kind: "unexpected"; code: string; message: string };

export const isAuthError = (value: unknown): value is AuthError =>
  typeof value === "object" && value !== null && "kind" in value;
