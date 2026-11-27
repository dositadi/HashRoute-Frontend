import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import type { Link } from "../domain/link";
import { LinkTicket } from "./LinkTicket";

const link: Link = {
  id: "l1",
  shortCode: "aZ3k9Q",
  shortUrl: "https://hr.example/aZ3k9Q",
  originalUrl: "https://example.com/spring/collection/2026/landing-page",
  status: "active",
  createdAt: new Date("2026-11-25T12:00:00Z"),
  expiresAt: null,
};

describe("LinkTicket", () => {
  it("reads as one element with its status", () => {
    render(<LinkTicket link={link} />);
    expect(screen.getByRole("article", { name: "Short link aZ3k9Q, active" })).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getByText("hr.example/aZ3k9Q")).toBeInTheDocument();
    expect(screen.getByText("example.com/spring/…/landing-page")).toBeInTheDocument();
  });

  it("copies the full short URL and says so", async () => {
    const user = userEvent.setup();
    render(<LinkTicket link={link} />);
    await user.click(screen.getByRole("button", { name: "Copy short link" }));
    expect(await navigator.clipboard.readText()).toBe("https://hr.example/aZ3k9Q");
    expect(screen.getByText("Copied")).toBeInTheDocument();
  });

  it("shows expired links as expired", () => {
    render(<LinkTicket link={{ ...link, status: "expired" }} />);
    expect(screen.getByRole("article", { name: "Short link aZ3k9Q, expired" })).toBeInTheDocument();
  });
});
