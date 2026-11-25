import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

/** Everything under /app needs a session. No session → sign in, then come back here. */
export const Route = createFileRoute("/app")({
  beforeLoad: ({ context, location }) => {
    if (!context.auth.isSignedIn()) {
      throw redirect({ to: "/login", search: { next: location.href } });
    }
  },
  component: Outlet,
});
