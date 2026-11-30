export type LinkStatus = "active" | "expired";

/** A short link, as the app thinks about it (camelCase, real Dates), not the wire format. */
export type Link = {
  id: string;
  shortCode: string;
  /** Full short URL, built by the server from PUBLIC_BASE_URL. Never assembled in the client. */
  shortUrl: string;
  originalUrl: string;
  status: LinkStatus;
  createdAt: Date;
  expiresAt: Date | null;
};

export type LinkOrder = "newest" | "oldest";

/** Newest first is how the API answers; oldest first is the same list reversed by creation time. */
export function sortLinks(links: readonly Link[], order: LinkOrder): Link[] {
  const sign = order === "newest" ? -1 : 1;
  return [...links].sort((a, b) => sign * (a.createdAt.getTime() - b.createdAt.getTime()));
}

/**
 * Does a link match what someone typed into the filter? Short codes are case-sensitive base62, so a
 * code match is exact-case; URLs are matched case-insensitively, like a browser's address bar.
 */
export function matchesFilter(link: Link, filter: string): boolean {
  const needle = filter.trim();
  if (!needle) return true;
  if (link.shortCode.includes(needle)) return true;
  const lower = needle.toLowerCase();
  return link.originalUrl.toLowerCase().includes(lower) || link.shortUrl.toLowerCase().includes(lower);
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** How many links were made in the last `days` days, counted back from `now`. */
export function createdWithin(links: readonly Link[], days: number, now: Date): number {
  const since = now.getTime() - days * DAY_MS;
  return links.filter((link) => link.createdAt.getTime() >= since).length;
}
