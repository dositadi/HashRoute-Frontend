import { describe, expect, it, vi } from "vitest";
import { err, ok } from "@/shared/kernel/result";
import type { SessionTokens } from "../domain/session";
import type { AuthGateway, SessionStore } from "./ports";
import { createAuthUseCases } from "./use-cases";

const tokens: SessionTokens = { accessToken: "a", refreshToken: "r", expiresAt: new Date() };

function fakes(gateway: Partial<AuthGateway> = {}) {
  const session: SessionStore = { start: vi.fn(), end: vi.fn(), isActive: vi.fn(() => false) };
  const full: AuthGateway = {
    register: vi.fn(async () => ok(undefined)),
    signIn: vi.fn(async () => ok(tokens)),
    currentProfile: vi.fn(),
    ...gateway,
  };
  return { session, gateway: full, auth: createAuthUseCases({ gateway: full, session }) };
}

describe("auth use cases", () => {
  it("starts a session with the remember choice", async () => {
    const { auth, session } = fakes();
    await auth.signIn({ email: "a@b.co", password: "x", remember: false });
    expect(session.start).toHaveBeenCalledWith(tokens, { remember: false });
  });

  it("does not start a session when sign-in fails", async () => {
    const { auth, session } = fakes({ signIn: async () => err({ kind: "invalid_credentials" }) });
    const r = await auth.signIn({ email: "a@b.co", password: "x", remember: true });
    expect(r).toEqual({ ok: false, error: { kind: "invalid_credentials" } });
    expect(session.start).not.toHaveBeenCalled();
  });

  it("signs in after registering, and remembers the new account", async () => {
    const { auth, gateway, session } = fakes();
    await auth.register({ name: "Ada", email: "a@b.co", password: "Hashroute$" });
    expect(gateway.signIn).toHaveBeenCalledWith({ email: "a@b.co", password: "Hashroute$" });
    expect(session.start).toHaveBeenCalledWith(tokens, { remember: true });
  });

  it("stops when registration fails", async () => {
    const { auth, gateway } = fakes({ register: async () => err({ kind: "email_taken" }) });
    const r = await auth.register({ name: "Ada", email: "a@b.co", password: "Hashroute$" });
    expect(r.ok).toBe(false);
    expect(gateway.signIn).not.toHaveBeenCalled();
  });
});
