import { describe, expect, it, vi } from "vitest";
import { ok } from "@/shared/kernel/result";
import type { Link } from "../domain/link";
import type { LinkRepository } from "./ports";
import { createLinksUseCases } from "./use-cases";

const link: Link = {
  id: "l1",
  shortCode: "aZ3k9Q",
  shortUrl: "https://hr.example/aZ3k9Q",
  originalUrl: "https://example.com/page",
  status: "active",
  createdAt: new Date(),
  expiresAt: null,
};

function fakes() {
  const repository: LinkRepository = {
    create: vi.fn(async () => ok(link)),
    list: vi.fn(async () => ok([link])),
    get: vi.fn(async () => ok(link)),
    deactivate: vi.fn(async () => ok(undefined)),
  };
  return { repository, links: createLinksUseCases({ repository }) };
}

describe("links use cases", () => {
  it("refuses a link the backend would refuse, without a request", async () => {
    const { links, repository } = fakes();
    const r = await links.shortenLink("javascript:alert(1)");
    expect(r).toEqual({
      ok: false,
      error: { kind: "invalid_url", message: "Only http and https links can be shortened." },
    });
    expect(repository.create).not.toHaveBeenCalled();
  });

  it("sends the normalized URL (https:// added, spaces trimmed)", async () => {
    const { links, repository } = fakes();
    const r = await links.shortenLink("  example.com/page ");
    expect(r).toEqual({ ok: true, value: link });
    expect(repository.create).toHaveBeenCalledWith("https://example.com/page");
  });

  it("passes list, get and deactivate straight to the repository", async () => {
    const { links, repository } = fakes();
    await links.listLinks();
    await links.getLink("l1");
    await links.deactivateLink("l1");
    expect(repository.list).toHaveBeenCalledOnce();
    expect(repository.get).toHaveBeenCalledWith("l1");
    expect(repository.deactivate).toHaveBeenCalledWith("l1");
  });
});
