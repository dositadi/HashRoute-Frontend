import { describe, expect, it } from "vitest";
import { safeRedirect } from "./safe-redirect";

describe("safeRedirect", () => {
  it.each([
    [undefined, "/app"],
    ["/app/links/abc?x=1#top", "/app/links/abc?x=1#top"],
    ["https://evil.example/app", "/app"],
    ["//evil.example", "/app"],
    ["/\\evil.example", "/app"],
    ["javascript:alert(1)", "/app"],
    ["/login?next=/app", "/app"],
    ["/register", "/app"],
  ])("%s → %s", (input, expected) => {
    expect(safeRedirect(input)).toBe(expected);
  });
});
