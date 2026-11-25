// Public surface of the auth module. Code outside the module imports from "@/modules/auth" only.

// Wiring (composition root only)
export { type AuthUseCases, createAuthUseCases } from "./application/use-cases";
export type { AuthError } from "./domain/errors";
export { isAuthError } from "./domain/errors";
export type { Profile } from "./domain/profile";
export { createBrowserSessionStore } from "./infrastructure/browser-session-store";
export { createHttpAuthGateway } from "./infrastructure/http-auth-gateway";

// UI
export { AccountPreview } from "./presentation/AccountPreview";
export { AuthProvider, useAuth } from "./presentation/auth-context";
export { authKeys, meQueryOptions, useSignOut } from "./presentation/queries";
export { RegisterScreen } from "./presentation/RegisterScreen";
export { SignInScreen } from "./presentation/SignInScreen";
