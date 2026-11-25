const PROBE_ORIGIN = "http://probe.invalid";
const AUTH_PAGES = ["/login", "/register"];

/**
 * Where to go after signing in. Only same-origin paths are allowed, so `?next=https://evil.example`
 * or `?next=//evil.example` can't turn the login page into an open redirect.
 */
export function safeRedirect(target: string | undefined, fallback = "/app"): string {
  if (!target?.startsWith("/") || target.startsWith("//") || target.startsWith("/\\")) return fallback;
  try {
    const url = new URL(target, PROBE_ORIGIN);
    if (url.origin !== PROBE_ORIGIN) return fallback;
    if (AUTH_PAGES.some((page) => url.pathname === page || url.pathname.startsWith(`${page}/`)))
      return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
