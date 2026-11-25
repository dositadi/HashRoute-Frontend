import { describe, expect, it } from "vitest";
import { meetsPasswordPolicy, passwordRules, registrationSchema, signInSchema } from "./credentials";

describe("password policy (mirrors the backend)", () => {
  it.each([
    ["Short$1", false], // 7 chars
    ["alllower$", false], // no uppercase
    ["ALLUPPER$", false], // no lowercase
    ["NoSymbol1", false], // none of $ # &
    ["Hashroute$", true],
    ["Hashroute#", true],
    ["Hashroute&", true],
  ])("%s → %s", (password, ok) => {
    expect(meetsPasswordPolicy(password)).toBe(ok);
  });

  it("reports each rule separately for the live checklist", () => {
    const met = passwordRules.filter((r) => r.test("abc")).map((r) => r.id);
    expect(met).toEqual(["lowercase"]);
  });

  it("only accepts ASCII uppercase, like the backend", () => {
    expect(passwordRules.find((r) => r.id === "uppercase")?.test("ÉÇÀ")).toBe(false);
  });
});

describe("registration", () => {
  it("counts name length in characters, not UTF-16 units", () => {
    expect(registrationSchema.shape.name.safeParse("🙂🙂🙂").success).toBe(true);
    expect(registrationSchema.shape.name.safeParse("Al").success).toBe(false);
    expect(registrationSchema.shape.name.safeParse("a".repeat(21)).success).toBe(false);
  });

  it("trims the email", () => {
    const r = registrationSchema.safeParse({
      name: "Ada",
      email: "  ada@example.com ",
      password: "Hashroute$",
    });
    expect(r.success && r.data.email).toBe("ada@example.com");
  });
});

describe("sign in", () => {
  it("only requires a password to be present", () => {
    expect(signInSchema.safeParse({ email: "a@b.co", password: "x", remember: false }).success).toBe(true);
    const empty = signInSchema.safeParse({ email: "a@b.co", password: "", remember: false });
    expect(empty.success).toBe(false);
  });

  it("says when the email is missing rather than malformed", () => {
    const r = signInSchema.safeParse({ email: "", password: "x", remember: false });
    expect(r.error?.issues[0]?.message).toBe("Enter your email.");
  });
});
