import { type ApiClient, ApiError, type Link as WireLink } from "@hashroute/api";
import { describe, expect, it, vi } from "vitest";
import { createHttpLinkRepository, toLink, toLinkError } from "./http-link-repository";

const wire: WireLink = {
  id: "l1",
  short_code: "aZ3k9Q",
  short_url: "https://hr.example/aZ3k9Q",
  original_url: "https://example.com/page",
  status: "active",
  created_at: "2026-11-26T10:00:00Z",
  expires_at: null,
};

describe("toLink", () => {
  it("maps the wire DTO to the domain shape", () => {
    expect(toLink(wire)).toEqual({
      id: "l1",
      shortCode: "aZ3k9Q",
      shortUrl: "https://hr.example/aZ3k9Q",
      originalUrl: "https://example.com/page",
      status: "active",
      createdAt: new Date("2026-11-26T10:00:00Z"),
      expiresAt: null,
    });
    expect(toLink({ ...wire, expires_at: "2026-12-01T00:00:00Z" }).expiresAt).toEqual(
      new Date("2026-12-01T00:00:00Z"),
    );
  });
});

describe("toLinkError", () => {
  it.each([
    [
      new ApiError(400, "invalid_url", "url must use http or https"),
      { kind: "invalid_url", message: "Url must use http or https." },
    ],
    [
      new ApiError(422, "validation_failed", "invalid", { url: ["url is too long"] }),
      { kind: "invalid_url", message: "Url is too long." },
    ],
    [new ApiError(404, "not_found", "no link"), { kind: "not_found" }],
    [new ApiError(400, "invalid_id", "bad id"), { kind: "not_found" }],
    [new ApiError(401, "token_expired", "expired"), { kind: "session_expired" }],
    [new ApiError(0, "network_error", "offline"), { kind: "unavailable", code: "network_error" }],
    [
      new ApiError(500, "internal_error", "boom"),
      { kind: "unexpected", code: "internal_error", message: "boom" },
    ],
  ] as const)("%s", (error, expected) => {
    expect(toLinkError(error)).toEqual(expected);
  });

  it("treats validation without a url detail as unexpected, keeping the code", () => {
    expect(toLinkError(new ApiError(422, "validation_failed", "invalid", {}))).toEqual({
      kind: "unexpected",
      code: "validation_failed",
      message: "invalid",
    });
  });
});

describe("createHttpLinkRepository", () => {
  it("returns results instead of throwing", async () => {
    const api = {
      links: {
        create: vi.fn(async () => wire),
        list: vi.fn(async () => [wire]),
        get: vi.fn(async () => {
          throw new ApiError(404, "not_found", "no link");
        }),
        deactivate: vi.fn(async () => undefined),
      },
    } as unknown as ApiClient;
    const repo = createHttpLinkRepository(api);

    expect(await repo.create("https://example.com/page")).toMatchObject({ ok: true, value: { id: "l1" } });
    expect(api.links.create).toHaveBeenCalledWith({ url: "https://example.com/page" });
    expect(await repo.list()).toMatchObject({ ok: true, value: [{ shortCode: "aZ3k9Q" }] });
    expect(await repo.get("nope")).toEqual({ ok: false, error: { kind: "not_found" } });
    expect(await repo.deactivate("l1")).toEqual({ ok: true, value: undefined });
  });
});
