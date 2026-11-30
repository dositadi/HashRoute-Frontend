import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { AuthProvider } from "@/modules/auth";
import { LinksProvider } from "@/modules/links";
import { createContainer } from "./container";
import { createQueryClient } from "./query-client";
import { createAppRouter } from "./router";

const container = createContainer();
const queryClient = createQueryClient();
const router = createAppRouter({ queryClient, auth: container.auth, links: container.links });

// When the API says the session is gone: drop cached data and go to sign-in, coming back here after.
container.onSessionExpired(() => {
  queryClient.clear();
  const next = router.state.location.href;
  void router.navigate({ to: "/login", search: { reason: "expired", next }, replace: true });
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider auth={container.auth}>
        <LinksProvider links={container.links}>
          <RouterProvider router={router} />
        </LinksProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
