import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { env } from "@/app/env";
import { meQueryOptions } from "@/modules/auth";
import { DashboardPending, DashboardScreen, linksQueryOptions } from "@/modules/links";

export const Route = createFileRoute("/app/")({
  validateSearch: z.object({
    /** A URL pasted on the landing page: prefilled in the create bar, dropped once it's shortened. */
    url: z.string().optional().catch(undefined),
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(meQueryOptions(context.auth)),
      context.queryClient.ensureQueryData(linksQueryOptions(context.links)),
    ]),
  pendingComponent: DashboardPending,
  component: AppHome,
});

function AppHome() {
  const { url } = Route.useSearch();
  const { auth } = Route.useRouteContext();
  const { data: me } = useSuspenseQuery(meQueryOptions(auth));
  const navigate = useNavigate();
  return (
    <DashboardScreen
      name={me.name}
      pendingUrl={url}
      onPendingUrlUsed={() => navigate({ to: "/app", search: {}, replace: true })}
      shortLinkBase={env.VITE_PUBLIC_BASE_URL}
    />
  );
}
