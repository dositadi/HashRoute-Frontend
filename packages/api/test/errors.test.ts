import { describe, expect, it } from "vitest";
import { ApiError, isApiError } from "../src";

describe("ApiError", () => {
  it("keeps status, code and details", () => {
    const err = new ApiError(422, "validation_failed", "Invalid input", { url: ["Too long"] });
    expect(err).toBeInstanceOf(Error);
    expect(isApiError(err)).toBe(true);
    expect(err.code).toBe("validation_failed");
    expect(err.details?.url?.[0]).toBe("Too long");
    expect(err.isClientError).toBe(true);
  });

  it("treats network errors as not the client's fault", () => {
    expect(new ApiError(0, "network_error", "Offline").isClientError).toBe(false);
  });
});
