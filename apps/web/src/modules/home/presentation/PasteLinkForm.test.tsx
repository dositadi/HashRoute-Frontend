import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PasteLinkForm } from "./PasteLinkForm";

function setup(signedIn = false) {
  const onShorten = vi.fn();
  const user = userEvent.setup();
  render(<PasteLinkForm signedIn={signedIn} onShorten={onShorten} />);
  return { user, onShorten, input: screen.getByLabelText("Paste a long link") };
}

describe("PasteLinkForm", () => {
  it("hands over a checked, normalized URL", async () => {
    const { user, onShorten, input } = setup();
    await user.type(input, "example.com/spring");
    await user.click(screen.getByRole("button", { name: "Shorten link" }));
    expect(onShorten).toHaveBeenCalledWith("https://example.com/spring");
  });

  it("refuses links the API would refuse, with a reason", async () => {
    const { user, onShorten, input } = setup();
    await user.type(input, "javascript:alert(1)");
    await user.click(screen.getByRole("button", { name: "Shorten link" }));
    expect(await screen.findByText("Only http and https links can be shortened.")).toBeInTheDocument();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(onShorten).not.toHaveBeenCalled();
  });

  it("tells signed-out visitors what happens next", () => {
    setup(false);
    expect(screen.getByText("You'll create an account first. Your link comes with you.")).toBeInTheDocument();
  });
});
