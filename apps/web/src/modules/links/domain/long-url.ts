import { z } from "zod";
import { err, ok, type Result } from "@/shared/kernel/result";

/*
 * Which links can be shortened. Mirrors the backend exactly
 * (HashRoute crates/hashroute/src/internal/routehasher/service/url_check.rs):
 * http/https only, a host, no user:password@, at most 2048 bytes.
 * That rules out javascript:, data:, file: and friends.
 */

export const MAX_URL_BYTES = 2048;

export type LongUrlProblem = "empty" | "too_long" | "not_a_url" | "scheme" | "no_host" | "credentials";

const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:/i;

export function checkLongUrl(raw: string): Result<string, LongUrlProblem> {
  const trimmed = raw.trim();
  if (!trimmed) return err("empty");
  // People paste "example.com/page"; assume https rather than refusing it.
  const candidate = HAS_SCHEME.test(trimmed) ? trimmed : `https://${trimmed}`;
  // Rust's str::len() counts bytes, so count bytes too.
  if (new TextEncoder().encode(candidate).length > MAX_URL_BYTES) return err("too_long");

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return err("not_a_url");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return err("scheme");
  if (!url.hostname) return err("no_host");
  if (url.username || url.password) return err("credentials");
  return ok(candidate);
}

export const longUrlMessages: Record<LongUrlProblem, string> = {
  empty: "Paste a link first.",
  too_long: "That link is longer than 2048 characters.",
  not_a_url: "Paste a full link starting with https://",
  scheme: "Only http and https links can be shortened.",
  no_host: "That link is missing a website address.",
  credentials: "Links with a username or password inside can't be shortened.",
};

/** For forms: validates and normalizes (adds https:// when missing). */
export const longUrlSchema = z.string().transform((value, ctx) => {
  const result = checkLongUrl(value);
  if (!result.ok) {
    ctx.addIssue({ code: "custom", message: longUrlMessages[result.error] });
    return z.NEVER;
  }
  return result.value;
});
