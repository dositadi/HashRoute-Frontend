import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AccountPreview, meQueryOptions } from "@/modules/auth";

export const Route = createFileRoute("/app/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(meQueryOptions(context.auth)),
  component: AppHome,
});

function AppHome() {
  const navigate = useNavigate();
  return <AccountPreview onSignedOut={() => navigate({ to: "/login", replace: true })} />;
}
