import { describe, expect, it } from "vitest";
import { afterAuthHref } from "./-after-auth";

describe("afterAuthHref", () => {
  it("sends a pasted URL to /app to be shortened", () => {
    expect(afterAuthHref("/somewhere", "https://example.com/a?b=1")).toBe(
      "/app?url=https%3A%2F%2Fexample.com%2Fa%3Fb%3D1",
    );
  });
  it("otherwise honours a safe next", () => {
    expect(afterAuthHref("/app", undefined)).toBe("/app");
    expect(afterAuthHref("https://evil.example", undefined)).toBe("/app");
  });
});
