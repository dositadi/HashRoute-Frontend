import { describe, expect, it } from "vitest";
import { err, ok } from "./result";

describe("Result", () => {
  it("narrows on ok", () => {
    const r = Math.random() > 2 ? err("never") : ok(42);
    if (r.ok) expect(r.value).toBe(42);
    else throw new Error("should be ok");
  });
});
