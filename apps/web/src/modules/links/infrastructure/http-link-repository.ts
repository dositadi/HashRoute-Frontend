import { type ApiClient, isApiError, type Link as WireLink } from "@hashroute/api";
import { err, ok, type Result } from "@/shared/kernel/result";
import type { LinkRepository } from "../application/ports";
import type { LinkError } from "../domain/errors";
import type { Link } from "../domain/link";

/** Adapter: LinkRepository over HTTP. Converts wire DTOs to domain objects and ApiError to LinkError. */
export function createHttpLinkRepository(api: ApiClient): LinkRepository {
  return {
    create: (url) => attempt(async () => toLink(await api.links.create({ url }))),
    list: () => attempt(async () => (await api.links.list()).map(toLink)),
    get: (id) => attempt(async () => toLink(await api.links.get(id))),
    deactivate: (id) => attempt(() => api.links.deactivate(id)),
  };
}

async function attempt<T>(run: () => Promise<T>): Promise<Result<T, LinkError>> {
  try {
    return ok(await run());
  } catch (error) {
    return err(toLinkError(error));
  }
}

export const toLink = (w: WireLink): Link => ({
  id: w.id,
  shortCode: w.short_code,
  shortUrl: w.short_url,
  originalUrl: w.original_url,
  status: w.status,
  createdAt: new Date(w.created_at),
  expiresAt: w.expires_at === null ? null : new Date(w.expires_at),
});

/** Server messages are lowercase ("url is not valid"); make them read like sentences. */
const sentence = (s: string) => {
  const text = s.charAt(0).toUpperCase() + s.slice(1);
  return /[.!?]$/.test(text) ? text : `${text}.`;
};

export function toLinkError(error: unknown): LinkError {
  if (!isApiError(error)) {
    return {
      kind: "unexpected",
      code: "unknown",
      message: error instanceof Error ? error.message : String(error),
    };
  }
  switch (error.code) {
    case "invalid_url":
      return { kind: "invalid_url", message: sentence(error.message) };
    case "validation_failed": {
      const first = error.details?.url?.[0];
      return first
        ? { kind: "invalid_url", message: sentence(first) }
        : { kind: "unexpected", code: error.code, message: error.message };
    }
    // A malformed id can never name a link of yours, so it reads the same as an unknown one.
    case "not_found":
    case "invalid_id":
      return { kind: "not_found" };
    case "missing_token":
    case "invalid_token":
    case "token_expired":
      return { kind: "session_expired" };
    default:
      return error.isTransient
        ? { kind: "unavailable", code: error.code }
        : { kind: "unexpected", code: error.code, message: error.message };
  }
}
