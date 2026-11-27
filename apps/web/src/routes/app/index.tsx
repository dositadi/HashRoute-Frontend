import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { AccountPreview, meQueryOptions } from "@/modules/auth";

export const Route = createFileRoute("/app/")({
  validateSearch: z.object({
    /** A URL pasted on the landing page. The links dashboard will prefill its create bar with it. */
    url: z.string().optional().catch(undefined),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(meQueryOptions(context.auth)),
  component: AppHome,
});

function AppHome() {
  const { url } = Route.useSearch();
  const navigate = useNavigate();
  return <AccountPreview pendingUrl={url} onSignedOut={() => navigate({ to: "/login", replace: true })} />;
}
