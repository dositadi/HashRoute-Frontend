import { ok, type Result } from "@/shared/kernel/result";
import type { Registration, SignInInput } from "../domain/credentials";
import type { AuthError } from "../domain/errors";
import type { Profile } from "../domain/profile";
import type { AuthGateway, SessionStore } from "./ports";

export type AuthDeps = { gateway: AuthGateway; session: SessionStore };

export function createAuthUseCases({ gateway, session }: AuthDeps) {
  async function signIn({ remember, ...credentials }: SignInInput): Promise<Result<void, AuthError>> {
    const result = await gateway.signIn(credentials);
    if (!result.ok) return result;
    session.start(result.value, { remember });
    return ok(undefined);
  }

  /** Creating an account signs you in straight away; nobody wants to type the password twice. */
  async function register(input: Registration): Promise<Result<void, AuthError>> {
    const created = await gateway.register(input);
    if (!created.ok) return created;
    return signIn({ email: input.email, password: input.password, remember: true });
  }

  return {
    signIn,
    register,
    signOut: (): void => session.end(),
    isSignedIn: (): boolean => session.isActive(),
    currentProfile: (): Promise<Result<Profile, AuthError>> => gateway.currentProfile(),
  };
}

export type AuthUseCases = ReturnType<typeof createAuthUseCases>;
