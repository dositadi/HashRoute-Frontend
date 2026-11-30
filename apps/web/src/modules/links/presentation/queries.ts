import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Result } from "@/shared/kernel/result";
import type { LinksUseCases } from "../application/use-cases";
import type { LinkError } from "../domain/errors";
import type { Link } from "../domain/link";
import { useLinks } from "./links-context";

export const linkKeys = {
  all: ["links"] as const,
  detail: (id: string) => ["links", id] as const,
};

/** TanStack Query expects failures to be thrown; use cases return them. This is the bridge. */
async function unwrap<T>(pending: Promise<Result<T, LinkError>>): Promise<T> {
  const result = await pending;
  if (!result.ok) throw result.error;
  return result.value;
}

const STALE_MS = 30_000;

export const linksQueryOptions = (links: LinksUseCases) =>
  queryOptions({
    queryKey: linkKeys.all,
    queryFn: () => unwrap(links.listLinks()),
    staleTime: STALE_MS,
  });

export const linkQueryOptions = (links: LinksUseCases, id: string) =>
  queryOptions({
    queryKey: linkKeys.detail(id),
    queryFn: () => unwrap(links.getLink(id)),
    staleTime: STALE_MS,
  });

/** No optimistic insert: the short code comes from the server. The new link goes on top of the list. */
export function useCreateLink() {
  const links = useLinks();
  const queryClient = useQueryClient();
  return useMutation<Link, LinkError, string>({
    mutationFn: (url) => unwrap(links.shortenLink(url)),
    onSuccess: (link) => {
      queryClient.setQueryData<Link[]>(linkKeys.all, (old) => (old ? [link, ...old] : [link]));
      queryClient.setQueryData(linkKeys.detail(link.id), link);
    },
  });
}

/** Optimistic removal from the list, rolled back on error, refetched once it settles. */
export function useDeactivateLink() {
  const links = useLinks();
  const queryClient = useQueryClient();
  return useMutation<void, LinkError, string, { previous: Link[] | undefined }>({
    mutationFn: (id) => unwrap(links.deactivateLink(id)),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: linkKeys.all, exact: true });
      const previous = queryClient.getQueryData<Link[]>(linkKeys.all);
      queryClient.setQueryData<Link[]>(linkKeys.all, (old) => old?.filter((link) => link.id !== id));
      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) queryClient.setQueryData(linkKeys.all, context.previous);
    },
    onSuccess: (_void, id) => {
      // The detail page may still be on screen for a moment: show it as what it now is, instead of
      // removing it and making a mounted query refetch into a 404. The next real fetch gets the truth.
      queryClient.setQueryData<Link>(linkKeys.detail(id), (old) => old && { ...old, status: "expired" });
      void queryClient.invalidateQueries({ queryKey: linkKeys.detail(id), refetchType: "none" });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: linkKeys.all, exact: true }),
  });
}
