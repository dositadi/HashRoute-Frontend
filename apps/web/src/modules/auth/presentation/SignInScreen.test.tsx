import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { err } from "@/shared/kernel/result";
import { SignInScreen } from "./SignInScreen";
import { renderWithAuth } from "./test-utils";

const setup = (overrides = {}, props: { sessionEnded?: boolean } = {}) => {
  const onSignedIn = vi.fn();
  const user = userEvent.setup();
  const view = renderWithAuth(
    <SignInScreen
      onSignedIn={onSignedIn}
      registerLink={<a href="/register">Create an account</a>}
      {...props}
    />,
    overrides,
  );
  return { ...view, user, onSignedIn };
};

describe("SignInScreen", () => {
  it("validates before calling the API", async () => {
    const { user, auth } = setup();
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("Enter your email.")).toBeInTheDocument();
    expect(screen.getByText("Enter your password.")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
    expect(auth.signIn).not.toHaveBeenCalled();
  });

  it("signs in with the remember choice and moves on", async () => {
    const { user, auth, onSignedIn } = setup();
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "secret");
    await user.click(screen.getByLabelText("Keep me signed in on this device"));
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(auth.signIn).toHaveBeenCalledWith({
      email: "ada@example.com",
      password: "secret",
      remember: true,
    });
    expect(onSignedIn).toHaveBeenCalledOnce();
  });

  it("shows one message for wrong credentials, never which field was wrong", async () => {
    const { user, onSignedIn } = setup({ signIn: async () => err({ kind: "invalid_credentials" }) });
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "wrong");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Email or password is wrong.");
    expect(screen.getByLabelText("Email")).not.toHaveAttribute("aria-invalid");
    expect(onSignedIn).not.toHaveBeenCalled();
  });

  it("shows the error code when the API is unreachable", async () => {
    const { user } = setup({ signIn: async () => err({ kind: "unavailable", code: "network_error" }) });
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "x");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Code: network_error");
  });

  it("explains why you're here after a session ended", () => {
    setup({}, { sessionEnded: true });
    expect(screen.getByRole("status")).toHaveTextContent("Your session ended. Sign in again.");
  });

  it("lets you reveal the password", async () => {
    const { user } = setup();
    const toggle = screen.getByRole("button", { name: "Show password" });
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
    await user.click(toggle);
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "text");
    expect(toggle).toHaveAttribute("aria-pressed", "true");
  });
});
