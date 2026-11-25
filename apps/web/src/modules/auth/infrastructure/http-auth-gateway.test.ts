import { ApiError } from "@hashroute/api";
import { describe, expect, it } from "vitest";
import { toAuthError } from "./http-auth-gateway";

describe("toAuthError", () => {
  it("maps validation details onto known fields as sentences", () => {
    const e = new ApiError(422, "validation_failed", "invalid", {
      email: ["email is not valid"],
      password: ["password needs at least one of $, # or &", "second"],
      unknown_field: ["ignored"],
    });
    expect(toAuthError(e)).toEqual({
      kind: "validation",
      fields: { email: "Email is not valid.", password: "Password needs at least one of $, # or &." },
    });
  });

  it.each([
    ["invalid_credentials", 401, { kind: "invalid_credentials" }],
    ["email_taken", 409, { kind: "email_taken" }],
    ["token_expired", 401, { kind: "session_expired" }],
    ["network_error", 0, { kind: "unavailable", code: "network_error" }],
    ["timeout", 503, { kind: "unavailable", code: "timeout" }],
  ] as const)("%s", (code, status, expected) => {
    expect(toAuthError(new ApiError(status, code, "msg"))).toEqual(expected);
  });

  it("keeps the code of anything unexpected for support", () => {
    expect(toAuthError(new ApiError(500, "internal_error", "boom"))).toEqual({
      kind: "unexpected",
      code: "internal_error",
      message: "boom",
    });
  });
});
