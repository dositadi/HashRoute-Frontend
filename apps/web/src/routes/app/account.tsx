import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AccountScreen, meQueryOptions } from "@/modules/auth";

export const Route = createFileRoute("/app/account")({
  loader: ({ context }) => context.queryClient.ensureQueryData(meQueryOptions(context.auth)),
  component: AccountRoute,
});

function AccountRoute() {
  const navigate = useNavigate();
  // Logout is client-only: tokens and cache are cleared by the screen, then home (§3.4).
  return <AccountScreen onSignedOut={() => navigate({ to: "/", replace: true })} />;
}
