import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  type RouterHistory,
  RouterProvider,
} from "@tanstack/react-router";
import { render } from "@testing-library/react";
import { type ReactElement, Suspense } from "react";
import { vi } from "vitest";
import { ok } from "@/shared/kernel/result";
import type { LinksUseCases } from "../application/use-cases";
import type { Link } from "../domain/link";
import { LinksProvider } from "./links-context";
import { linkKeys } from "./queries";

export const makeLink = (id: string, overrides: Partial<Link> = {}): Link => ({
  id,
  shortCode: `c0de${id}`,
  shortUrl: `https://hr.example/c0de${id}`,
  originalUrl: `https://example.com/page/${id}`,
  status: "active",
  createdAt: new Date("2026-11-26T12:00:00Z"),
  expiresAt: null,
  ...overrides,
});

type Options = {
  /** Seeds ['links'], as a route loader would have. */
  links?: Link[];
  useCases?: Partial<LinksUseCases>;
};

/**
 * Screens get fake use cases: no HTTP, no storage. A one-route memory router is there only so
 * <Link> can render; tests never navigate through it.
 */
export function renderWithLinks(ui: ReactElement, { links, useCases = {} }: Options = {}) {
  const fake: LinksUseCases = {
    shortenLink: vi.fn(),
    listLinks: vi.fn(async () => ok(links ?? [])),
    getLink: vi.fn(),
    deactivateLink: vi.fn(async () => ok(undefined)),
    ...useCases,
  };
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: Number.POSITIVE_INFINITY },
      mutations: { retry: false },
    },
  });
  if (links) queryClient.setQueryData(linkKeys.all, links);

  const history: RouterHistory = createMemoryHistory({ initialEntries: ["/"] });
  const router = createRouter({
    routeTree: createRootRoute({ component: () => <Suspense>{ui}</Suspense> }),
    history,
  });

  const view = render(
    <QueryClientProvider client={queryClient}>
      <LinksProvider links={fake}>
        <RouterProvider router={router} />
      </LinksProvider>
    </QueryClientProvider>,
  );
  return { ...view, useCases: fake, queryClient };
}
