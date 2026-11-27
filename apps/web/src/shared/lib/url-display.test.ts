import { describe, expect, it } from "vitest";
import { faviconUrl, middleTruncate, withoutScheme } from "./url-display";

describe("withoutScheme", () => {
  it("drops the scheme", () => {
    expect(withoutScheme("https://example.com/a")).toBe("example.com/a");
    expect(withoutScheme("example.com")).toBe("example.com");
  });
});

describe("middleTruncate", () => {
  const url = "example.com/spring/collection/2026/landing-page";

  it("leaves short text alone", () => {
    expect(middleTruncate("example.com/a", 40)).toBe("example.com/a");
  });

  it("keeps the host, first segment and last segment", () => {
    expect(middleTruncate(url, 34)).toBe("example.com/spring/…/landing-page");
  });

  it("drops the first segment when it has to", () => {
    expect(middleTruncate(url, 28)).toBe("example.com/…/landing-page");
  });

  it("falls back to characters, never longer than max", () => {
    const out = middleTruncate(url, 16);
    expect(out).toHaveLength(16);
    expect(out).toContain("…");
  });
});

describe("faviconUrl", () => {
  it("uses the hostname", () => {
    expect(faviconUrl("https://www.example.com/x?y=1")).toBe(
      "https://icons.duckduckgo.com/ip3/www.example.com.ico",
    );
  });
  it("returns null for junk", () => {
    expect(faviconUrl("not a url")).toBeNull();
  });
});
