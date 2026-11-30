import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { AllLinksPending, AllLinksScreen, linksQueryOptions } from "@/modules/links";

export const Route = createFileRoute("/app/links/")({
  // Both optional, so the default view has a clean URL: /app/links.
  validateSearch: z.object({
    sort: z.enum(["newest", "oldest"]).optional().catch(undefined),
    q: z.string().optional().catch(undefined),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(linksQueryOptions(context.links)),
  pendingComponent: AllLinksPending,
  component: AllLinksRoute,
});

function AllLinksRoute() {
  const { sort, q } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  return (
    <AllLinksScreen
      order={sort ?? "newest"}
      filter={q ?? ""}
      // replace: typing a filter shouldn't leave one history entry per keystroke.
      onOrderChange={(order) =>
        navigate({
          search: (prev) => ({ ...prev, sort: order === "newest" ? undefined : order }),
          replace: true,
        })
      }
      onFilterChange={(filter) =>
        navigate({ search: (prev) => ({ ...prev, q: filter || undefined }), replace: true })
      }
    />
  );
}
