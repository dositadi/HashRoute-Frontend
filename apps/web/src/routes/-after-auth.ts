import { safeRedirect } from "@/shared/lib/safe-redirect";

/**
 * Where to go after signing in or registering. A URL pasted on the landing page wins: it goes to
 * /app so it can be shortened. Otherwise honour ?next (same-origin paths only).
 * The "-" prefix keeps this file out of the route tree.
 */
export function afterAuthHref(next: string | undefined, url: string | undefined): string {
  if (url) return `/app?${new URLSearchParams({ url }).toString()}`;
  return safeRedirect(next);
}
