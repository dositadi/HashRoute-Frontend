import { isApiError } from "@hashroute/api";
import { QueryClient } from "@tanstack/react-query";
import { isAuthError } from "@/modules/auth";
import { isLinkError } from "@/modules/links";

/** Only retry what can heal by itself: offline, timeouts, service down. Never a 4xx. */
function isTransient(error: unknown): boolean {
  if (isApiError(error)) return error.isTransient;
  if (isLinkError(error) || isAuthError(error)) return error.kind === "unavailable";
  return false;
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: (failureCount, error) => failureCount < 2 && isTransient(error),
        retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
      },
      mutations: { retry: false },
    },
  });
}
