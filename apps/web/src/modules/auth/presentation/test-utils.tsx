import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { vi } from "vitest";
import { ok } from "@/shared/kernel/result";
import type { AuthUseCases } from "../application/use-cases";
import { AuthProvider } from "./auth-context";

/** Screens get fake use cases: no HTTP, no storage, no router. */
export function renderWithAuth(ui: ReactElement, overrides: Partial<AuthUseCases> = {}) {
  const auth: AuthUseCases = {
    signIn: vi.fn(async () => ok(undefined)),
    register: vi.fn(async () => ok(undefined)),
    signOut: vi.fn(),
    isSignedIn: vi.fn(() => false),
    currentProfile: vi.fn(),
    ...overrides,
  };
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  const view = render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider auth={auth}>{ui}</AuthProvider>
    </QueryClientProvider>,
  );
  return { ...view, auth };
}
