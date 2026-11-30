import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { err, ok } from "@/shared/kernel/result";
import { CreateLinkBar } from "./CreateLinkBar";
import { linkKeys } from "./queries";
import { makeLink, renderWithLinks } from "./test-utils";

describe("CreateLinkBar", () => {
  it("creates a link, puts it on top of the list and clears the field", async () => {
    const user = userEvent.setup();
    const created = makeLink("new", { shortCode: "aZ3k9Q" });
    const onCreated = vi.fn();
    const { useCases, queryClient } = renderWithLinks(<CreateLinkBar onCreated={onCreated} />, {
      links: [makeLink("old")],
      useCases: { shortenLink: vi.fn(async () => ok(created)) },
    });

    const input = await screen.findByLabelText("Paste a long link");
    await user.type(input, "example.com/spring");
    expect(screen.getByText("example.com")).toBeInTheDocument(); // paste-detect: where it goes
    await user.click(screen.getByRole("button", { name: "Shorten link" }));

    expect(useCases.shortenLink).toHaveBeenCalledWith("https://example.com/spring");
    expect(onCreated).toHaveBeenCalledWith(created);
    expect(input).toHaveValue("");
    expect(queryClient.getQueryData(linkKeys.all)).toEqual([created, makeLink("old")]);
    expect(screen.getByText("Created aZ3k9Q. It's at the top of your links.")).toBeInTheDocument();
  });

  it("checks the link with the backend's rule before sending", async () => {
    const user = userEvent.setup();
    const { useCases } = renderWithLinks(<CreateLinkBar />);
    await user.type(await screen.findByLabelText("Paste a long link"), "javascript:alert(1)");
    await user.click(screen.getByRole("button", { name: "Shorten link" }));

    expect(await screen.findByText("Only http and https links can be shortened.")).toBeInTheDocument();
    expect(screen.getByLabelText("Paste a long link")).toHaveAttribute("aria-invalid", "true");
    expect(useCases.shortenLink).not.toHaveBeenCalled();
  });

  it("puts the server's url message on the field", async () => {
    const user = userEvent.setup();
    renderWithLinks(<CreateLinkBar />, {
      useCases: {
        shortenLink: vi.fn(async () =>
          err({ kind: "invalid_url" as const, message: "Url host is not allowed." }),
        ),
      },
    });
    await user.type(await screen.findByLabelText("Paste a long link"), "https://example.com");
    await user.click(screen.getByRole("button", { name: "Shorten link" }));

    expect(await screen.findByText("Url host is not allowed.")).toBeInTheDocument();
    expect(screen.getByLabelText("Paste a long link")).toHaveFocus();
  });

  it("shows other failures above the form, with the code for support", async () => {
    const user = userEvent.setup();
    renderWithLinks(<CreateLinkBar />, {
      useCases: {
        shortenLink: vi.fn(async () => err({ kind: "unavailable" as const, code: "network_error" })),
      },
    });
    await user.type(await screen.findByLabelText("Paste a long link"), "https://example.com");
    await user.click(screen.getByRole("button", { name: "Shorten link" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't reach HashRoute. Check your connection and try again.",
    );
    expect(screen.getByText("Code: network_error")).toBeInTheDocument();
  });

  it("prefills and focuses a link carried over from the landing page", async () => {
    renderWithLinks(<CreateLinkBar initialUrl="https://example.com/kept" />);
    const input = await screen.findByLabelText("Paste a long link");
    expect(input).toHaveValue("https://example.com/kept");
    expect(input).toHaveFocus();
  });
});
