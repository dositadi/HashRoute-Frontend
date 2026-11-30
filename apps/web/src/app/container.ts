import { createClient } from "@hashroute/api";
import { createAuthUseCases, createBrowserSessionStore, createHttpAuthGateway } from "@/modules/auth";
import { createHttpLinkRepository, createLinksUseCases } from "@/modules/links";
import { env } from "./env";

/**
 * Composition root: the one place that builds infrastructure and hands it to the modules.
 * Swap an adapter here (e.g. a fake gateway for a demo) and no screen changes.
 */
export function createContainer() {
  const session = createBrowserSessionStore();

  let handleSessionExpired: () => void = () => {};
  const api = createClient({
    baseUrl: env.VITE_API_URL,
    tokens: session.tokenStore,
    onSessionExpired: () => handleSessionExpired(),
  });

  const auth = createAuthUseCases({ gateway: createHttpAuthGateway(api), session: session.sessionStore });
  const links = createLinksUseCases({ repository: createHttpLinkRepository(api) });

  return {
    auth,
    links,
    /** Set once the router exists (it needs the container first). */
    onSessionExpired(handler: () => void) {
      handleSessionExpired = handler;
    },
  };
}

export type Container = ReturnType<typeof createContainer>;
