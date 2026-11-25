import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it("keeps a text size and a text color together", () => {
    expect(cn("text-h1", "text-muted")).toBe("text-h1 text-muted");
  });

  it("lets the later size win", () => {
    expect(cn("text-h1", "text-h2")).toBe("text-h2");
  });
});
