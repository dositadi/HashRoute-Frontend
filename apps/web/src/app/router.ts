import type { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import type { AuthUseCases } from "@/modules/auth";
import type { LinksUseCases } from "@/modules/links";
import { routeTree } from "@/routeTree.gen";
import { RouteError } from "./RouteError";

export type RouterContext = {
  queryClient: QueryClient;
  auth: AuthUseCases;
  links: LinksUseCases;
};

export function createAppRouter(context: RouterContext) {
  return createRouter({
    routeTree,
    context,
    // Same as Vite's `base`: "/" in dev, "/HashRoute-Frontend/" on GitHub Pages. Routes stay written as "/app".
    basepath: import.meta.env.BASE_URL,
    defaultPreload: "intent",
    // Loaders read from TanStack Query's cache, so the router's own cache is not needed.
    defaultPreloadStaleTime: 0,
    defaultErrorComponent: RouteError,
    scrollRestoration: true,
  });
}

// Registers the router type so <Link>, useNavigate and useSearch are fully typed.
declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
