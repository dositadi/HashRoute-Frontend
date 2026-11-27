import { describe, expect, it } from "vitest";
import { checkLongUrl, longUrlSchema } from "./long-url";

describe("checkLongUrl (mirrors the backend)", () => {
  it.each([
    ["https://example.com/spring-sale", { ok: true, value: "https://example.com/spring-sale" }],
    ["  http://example.com ", { ok: true, value: "http://example.com" }],
    ["example.com/page", { ok: true, value: "https://example.com/page" }],
    ["", { ok: false, error: "empty" }],
    ["javascript:alert(1)", { ok: false, error: "scheme" }],
    ["data:text/html,<script>x</script>", { ok: false, error: "scheme" }],
    ["ftp://example.com/file", { ok: false, error: "scheme" }],
    ["https://user:secret@example.com", { ok: false, error: "credentials" }],
    ["https://", { ok: false, error: "not_a_url" }],
  ])("%s", (input, expected) => {
    expect(checkLongUrl(input)).toEqual(expected);
  });

  it("counts bytes, not characters, like Rust", () => {
    const path = "é".repeat(1020); // 2040 bytes, 1020 chars
    expect(checkLongUrl(`https://example.com/${path}`)).toEqual({ ok: false, error: "too_long" });
  });

  it("gives forms a readable message", () => {
    const r = longUrlSchema.safeParse("javascript:alert(1)");
    expect(r.error?.issues[0]?.message).toBe("Only http and https links can be shortened.");
  });
});
