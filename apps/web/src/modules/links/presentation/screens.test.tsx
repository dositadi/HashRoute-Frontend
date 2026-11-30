import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AllLinksScreen } from "./AllLinksScreen";
import { DashboardScreen } from "./DashboardScreen";
import { makeLink, renderWithLinks } from "./test-utils";

const dashboard = (props: Partial<Parameters<typeof DashboardScreen>[0]> = {}) => (
  <DashboardScreen name="Ada" shortLinkBase="https://hr.example" {...props} />
);

describe("DashboardScreen", () => {
  it("greets, counts real links and shows the newest five", async () => {
    const links = Array.from({ length: 7 }, (_, i) => makeLink(String(i)));
    renderWithLinks(dashboard(), { links });

    expect(await screen.findByText("Hi, Ada")).toBeInTheDocument();
    // The caption (dt) comes first in the DOM and is drawn under the number (dd).
    expect(screen.getByText("active links").nextElementSibling).toHaveTextContent("7");
    expect(screen.getAllByRole("article")).toHaveLength(5);
    expect(screen.getByRole("link", { name: "See all 7 links" })).toHaveAttribute("href", "/app/links");
  });

  it("shows the empty state and no stats when there are no links", async () => {
    renderWithLinks(dashboard(), { links: [] });

    expect(await screen.findByRole("heading", { name: "Nothing here yet" })).toBeInTheDocument();
    expect(screen.getByText(/Your first short link lands here/)).toBeInTheDocument();
    expect(screen.queryByText("active links")).not.toBeInTheDocument();
  });

  it("keeps a link pasted on the landing page and says so", async () => {
    renderWithLinks(dashboard({ pendingUrl: "https://example.com/kept" }), { links: [] });
    expect(await screen.findByText(/We kept the link you pasted/)).toBeInTheDocument();
    expect(screen.getByLabelText("Paste a long link")).toHaveValue("https://example.com/kept");
  });
});

describe("AllLinksScreen", () => {
  const links = [
    makeLink("1", {
      shortCode: "aZ3k9Q",
      originalUrl: "https://shop.example/sale",
      createdAt: new Date("2026-11-26"),
    }),
    makeLink("2", {
      shortCode: "Qq7Lm2",
      originalUrl: "https://blog.example/post",
      createdAt: new Date("2026-11-01"),
    }),
  ];
  const codes = () => screen.getAllByRole("article").map((a) => a.getAttribute("aria-label"));

  it("sorts by the order it's given and reports changes", async () => {
    const user = userEvent.setup();
    const onOrderChange = vi.fn();
    renderWithLinks(
      <AllLinksScreen order="newest" filter="" onOrderChange={onOrderChange} onFilterChange={vi.fn()} />,
      { links },
    );
    expect(await screen.findByText("2 active links.")).toBeInTheDocument();
    expect(codes()).toEqual(["Short link aZ3k9Q, active", "Short link Qq7Lm2, active"]);

    await user.click(screen.getByRole("radio", { name: "Oldest" }));
    // The route owns the URL; this screen only reports the choice.
    expect(onOrderChange).toHaveBeenCalledWith("oldest");
  });

  it("filters, and offers a way out when nothing matches", async () => {
    const user = userEvent.setup();
    const onFilterChange = vi.fn();
    renderWithLinks(
      <AllLinksScreen order="newest" filter="az3" onOrderChange={vi.fn()} onFilterChange={onFilterChange} />,
      { links },
    );

    expect(await screen.findByRole("heading", { name: "Nothing matches “az3”" })).toBeInTheDocument();
    expect(screen.getByText("0 of 2 active links match.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show all links" }));
    expect(onFilterChange).toHaveBeenCalledWith("");
  });

  it("shows only matching links", async () => {
    renderWithLinks(
      <AllLinksScreen order="oldest" filter="blog" onOrderChange={vi.fn()} onFilterChange={vi.fn()} />,
      { links },
    );
    expect(await screen.findByText("1 of 2 active links match.")).toBeInTheDocument();
    expect(codes()).toEqual(["Short link Qq7Lm2, active"]);
  });
});
