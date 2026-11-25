import { createContext, type ReactNode, use } from "react";
import type { AuthUseCases } from "../application/use-cases";

const AuthContext = createContext<AuthUseCases | null>(null);

/** The composition root hands the wired-up use cases to the UI here. Screens never build them. */
export function AuthProvider({ auth, children }: { auth: AuthUseCases; children: ReactNode }) {
  return <AuthContext value={auth}>{children}</AuthContext>;
}

export function useAuth(): AuthUseCases {
  const auth = use(AuthContext);
  if (!auth) throw new Error("useAuth() must be used inside <AuthProvider>.");
  return auth;
}
