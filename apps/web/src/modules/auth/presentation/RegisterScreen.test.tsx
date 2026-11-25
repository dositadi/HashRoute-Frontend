import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { err } from "@/shared/kernel/result";
import { RegisterScreen } from "./RegisterScreen";
import { renderWithAuth } from "./test-utils";

const setup = (overrides = {}) => {
  const onRegistered = vi.fn();
  const user = userEvent.setup();
  const view = renderWithAuth(
    <RegisterScreen onRegistered={onRegistered} signInLink={<a href="/login">Sign in</a>} />,
    overrides,
  );
  return { ...view, user, onRegistered };
};

async function fill(user: ReturnType<typeof userEvent.setup>, password = "Hashroute$") {
  await user.type(screen.getByLabelText("Name"), "Ada");
  await user.type(screen.getByLabelText("Email"), "ada@example.com");
  await user.type(screen.getByLabelText("Password"), password);
}

describe("RegisterScreen", () => {
  it("ticks password rules off as you type", async () => {
    const { user } = setup();
    const rules = screen.getByRole("list", { name: "Password rules" });
    expect(within(rules).getAllByText("(not yet)")).toHaveLength(4);
    await user.type(screen.getByLabelText("Password"), "Hashroute");
    expect(within(rules).getAllByText("(done)")).toHaveLength(3);
    await user.type(screen.getByLabelText("Password"), "#");
    expect(within(rules).queryAllByText("(not yet)")).toHaveLength(0);
  });

  it("creates the account and moves on", async () => {
    const { user, auth, onRegistered } = setup();
    await fill(user);
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(auth.register).toHaveBeenCalledWith({
      name: "Ada",
      email: "ada@example.com",
      password: "Hashroute$",
    });
    expect(onRegistered).toHaveBeenCalledOnce();
  });

  it("blocks a password that breaks a rule", async () => {
    const { user, auth } = setup();
    await fill(user, "hashroute$");
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("Your password doesn't meet every rule yet.")).toBeInTheDocument();
    expect(auth.register).not.toHaveBeenCalled();
  });

  it("puts server validation details on the matching field", async () => {
    const { user } = setup({
      register: async () => err({ kind: "validation", fields: { email: "Email is not valid." } }),
    });
    await fill(user);
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("Email is not valid.")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Email")).toHaveFocus();
  });

  it("says when the email already has an account", async () => {
    const { user } = setup({ register: async () => err({ kind: "email_taken" }) });
    await fill(user);
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(
      await screen.findByText("That email already has an account. Sign in instead."),
    ).toBeInTheDocument();
  });
});
