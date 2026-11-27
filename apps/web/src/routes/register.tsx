import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { RegisterScreen } from "@/modules/auth";
import { afterAuthHref } from "./-after-auth";

const searchSchema = z.object({
  next: z.string().optional().catch(undefined),
  /** A URL pasted on the landing page, carried through so it isn't lost. */
  url: z.string().optional().catch(undefined),
});

export const Route = createFileRoute("/register")({
  validateSearch: searchSchema,
  beforeLoad: ({ context, search }) => {
    if (context.auth.isSignedIn())
      throw redirect({ href: afterAuthHref(search.next, search.url), replace: true });
  },
  component: RegisterRoute,
});

function RegisterRoute() {
  const { next, url } = Route.useSearch();
  const navigate = useNavigate();
  return (
    <RegisterScreen
      onRegistered={() => navigate({ href: afterAuthHref(next, url), replace: true })}
      signInLink={
        <Link
          to="/login"
          search={{ next, url }}
          className="text-body text-accent-text underline underline-offset-4"
        >
          Sign in
        </Link>
      }
    />
  );
}
