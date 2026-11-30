import { createFileRoute, Outlet, Link as RouterLink, redirect } from "@tanstack/react-router";
import { AppHeader, navLinkStyles } from "@/shared/ui/patterns/AppHeader";
import { Logo } from "@/shared/ui/patterns/Logo";

/** Everything under /app needs a session. No session → sign in, then come back here. */
export const Route = createFileRoute("/app")({
  beforeLoad: ({ context, location }) => {
    if (!context.auth.isSignedIn()) {
      throw redirect({ to: "/login", search: { next: location.href } });
    }
  },
  component: AppLayout,
});

function AppLayout() {
  return (
    <>
      <AppHeader
        brand={
          <RouterLink to="/app" aria-label="HashRoute, your links" className="rounded-control">
            <Logo compact />
          </RouterLink>
        }
      >
        <RouterLink to="/app/links" className={navLinkStyles}>
          All links
        </RouterLink>
        <RouterLink to="/app/account" className={navLinkStyles}>
          Account
        </RouterLink>
      </AppHeader>
      <Outlet />
    </>
  );
}
