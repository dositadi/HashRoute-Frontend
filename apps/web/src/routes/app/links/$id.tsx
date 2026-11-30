import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { RouteError } from "@/app/RouteError";
import {
  isLinkError,
  LinkDetailPending,
  LinkDetailScreen,
  LinkNotFound,
  linkQueryOptions,
} from "@/modules/links";

export const Route = createFileRoute("/app/links/$id")({
  loader: async ({ context, params }) => {
    try {
      return await context.queryClient.ensureQueryData({
        ...linkQueryOptions(context.links, params.id),
        // A link deactivated elsewhere is marked stale: check again instead of trusting the cache.
        revalidateIfStale: true,
      });
    } catch (error) {
      // A missing link is an expected answer, not a crash: route it to notFoundComponent.
      if (isLinkError(error) && error.kind === "not_found") throw notFound();
      throw error;
    }
  },
  pendingComponent: LinkDetailPending,
  notFoundComponent: LinkNotFound,
  // Fallback for a link that disappears while the page is open (a refetch answering 404).
  errorComponent: (props) =>
    isLinkError(props.error) && props.error.kind === "not_found" ? (
      <LinkNotFound />
    ) : (
      <RouteError {...props} />
    ),
  component: LinkDetailRoute,
});

function LinkDetailRoute() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  return (
    <LinkDetailScreen
      id={id}
      onDeactivated={async (link) => {
        await navigate({ to: "/app/links", replace: true });
        // The page it happened on is gone, so this is a toast (§6.8).
        toast(`Link ${link.shortCode} deactivated`);
      }}
    />
  );
}
