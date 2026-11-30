/** Every way a links action can fail, in the domain's words. Screens decide how to say it. */
export type LinkError =
  | { kind: "invalid_url"; message: string }
  /** Unknown id, or a link that was deactivated: the API returns neither. */
  | { kind: "not_found" }
  | { kind: "session_expired" }
  | { kind: "unavailable"; code: string }
  | { kind: "unexpected"; code: string; message: string };

const KINDS: ReadonlySet<string> = new Set<LinkError["kind"]>([
  "invalid_url",
  "not_found",
  "session_expired",
  "unavailable",
  "unexpected",
]);

export const isLinkError = (value: unknown): value is LinkError =>
  typeof value === "object" &&
  value !== null &&
  "kind" in value &&
  typeof value.kind === "string" &&
  KINDS.has(value.kind);

/** The code shown in small muted text for support. */
export function linkErrorCode(error: LinkError): string {
  return "code" in error ? error.code : error.kind;
}
