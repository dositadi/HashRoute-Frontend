/** "https://example.com/a" → "example.com/a". For display only; never for links you open. */
export function withoutScheme(url: string): string {
  return url.replace(/^[a-z][a-z0-9+.-]*:\/\//i, "");
}

/**
 * Shortens a URL in the middle so the site and the end of the path stay readable:
 * "example.com/spring/collection/2026/landing-page" → "example.com/spring/…/landing-page".
 * Prefers whole path segments; falls back to cutting characters.
 */
export function middleTruncate(text: string, max: number): string {
  if (text.length <= max) return text;

  const hostEnd = text.indexOf("/");
  const lastSlash = text.lastIndexOf("/");
  if (hostEnd > 0 && lastSlash > hostEnd) {
    const tail = text.slice(lastSlash);
    const firstSegmentEnd = text.indexOf("/", hostEnd + 1);
    if (firstSegmentEnd > 0 && firstSegmentEnd < lastSlash) {
      const keepFirst = `${text.slice(0, firstSegmentEnd)}/…${tail}`;
      if (keepFirst.length <= max) return keepFirst;
    }
    const hostAndTail = `${text.slice(0, hostEnd)}/…${tail}`;
    if (hostAndTail.length <= max) return hostAndTail;
  }

  const keep = Math.max(max - 1, 2);
  const front = Math.ceil(keep * 0.6);
  return `${text.slice(0, front)}…${text.slice(text.length - (keep - front))}`;
}

/** The site's own favicon, used as a 16px hint of where a link goes. */
export function faviconUrl(url: string): string | null {
  try {
    return `https://icons.duckduckgo.com/ip3/${new URL(url).hostname}.ico`;
  } catch {
    return null;
  }
}
