import { describe, expect, it } from "vitest";
import { createdWithin, type Link, matchesFilter, sortLinks } from "./link";

const make = (id: string, createdAt: string, extra: Partial<Link> = {}): Link => ({
  id,
  shortCode: `code${id}`,
  shortUrl: `https://hr.example/code${id}`,
  originalUrl: `https://example.com/${id}`,
  status: "active",
  createdAt: new Date(createdAt),
  expiresAt: null,
  ...extra,
});

const a = make("a", "2026-11-01T00:00:00Z");
const b = make("b", "2026-11-20T00:00:00Z");
const c = make("c", "2026-11-26T00:00:00Z");

describe("sortLinks", () => {
  it("orders by creation time either way, without touching the input", () => {
    const input = [b, c, a];
    expect(sortLinks(input, "newest").map((l) => l.id)).toEqual(["c", "b", "a"]);
    expect(sortLinks(input, "oldest").map((l) => l.id)).toEqual(["a", "b", "c"]);
    expect(input.map((l) => l.id)).toEqual(["b", "c", "a"]);
  });
});

describe("matchesFilter", () => {
  const link = make("x", "2026-11-26T00:00:00Z", {
    shortCode: "aZ3k9Q",
    originalUrl: "https://Example.com/Spring-Sale",
  });

  it.each([
    ["", true],
    ["   ", true],
    ["aZ3", true],
    ["az3", false], // codes are case-sensitive base62
    ["example.com/spring", true], // URLs are not
    ["hr.example", true],
    ["nowhere", false],
  ])("%j → %s", (filter, expected) => {
    expect(matchesFilter(link, filter)).toBe(expected);
  });
});

describe("createdWithin", () => {
  it("counts links made in the window, inclusive of its start", () => {
    const now = new Date("2026-11-27T00:00:00Z");
    // b is exactly 7 days old (counted), c is 1 day old, a is 26 days old.
    expect(createdWithin([a, b, c], 7, now)).toBe(2);
    expect(createdWithin([make("d", "2026-11-19T23:59:59Z")], 7, now)).toBe(0);
    expect(createdWithin([], 7, now)).toBe(0);
  });
});
