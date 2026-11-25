import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { SignInScreen } from "@/modules/auth";
import { safeRedirect } from "@/shared/lib/safe-redirect";

const searchSchema = z.object({
  next: z.string().optional().catch(undefined),
  reason: z.enum(["expired"]).optional().catch(undefined),
});

export const Route = createFileRoute("/login")({
  validateSearch: searchSchema,
  beforeLoad: ({ context, search }) => {
    if (context.auth.isSignedIn()) throw redirect({ href: safeRedirect(search.next), replace: true });
  },
  component: LoginRoute,
});

function LoginRoute() {
  const { next, reason } = Route.useSearch();
  const navigate = useNavigate();
  return (
    <SignInScreen
      sessionEnded={reason === "expired"}
      onSignedIn={() => navigate({ href: safeRedirect(next), replace: true })}
      registerLink={
        <Link
          to="/register"
          search={{ next }}
          className="text-label text-accent-text underline underline-offset-4"
        >
          Create an account
        </Link>
      }
    />
  );
}
