import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { SignInScreen } from "@/modules/auth";
import { afterAuthHref } from "./-after-auth";

const searchSchema = z.object({
  next: z.string().optional().catch(undefined),
  /** A URL pasted on the landing page, carried through so it isn't lost. */
  url: z.string().optional().catch(undefined),
  reason: z.enum(["expired"]).optional().catch(undefined),
});

export const Route = createFileRoute("/login")({
  validateSearch: searchSchema,
  beforeLoad: ({ context, search }) => {
    if (context.auth.isSignedIn())
      throw redirect({ href: afterAuthHref(search.next, search.url), replace: true });
  },
  component: LoginRoute,
});

function LoginRoute() {
  const { next, reason, url } = Route.useSearch();
  const navigate = useNavigate();
  return (
    <SignInScreen
      sessionEnded={reason === "expired"}
      onSignedIn={() => navigate({ href: afterAuthHref(next, url), replace: true })}
      registerLink={
        <Link
          to="/register"
          search={{ next, url }}
          className="text-body text-accent-text underline underline-offset-4"
        >
          Create an account
        </Link>
      }
    />
  );
}
