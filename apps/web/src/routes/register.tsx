import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { RegisterScreen } from "@/modules/auth";
import { safeRedirect } from "@/shared/lib/safe-redirect";

const searchSchema = z.object({
  next: z.string().optional().catch(undefined),
});

export const Route = createFileRoute("/register")({
  validateSearch: searchSchema,
  beforeLoad: ({ context, search }) => {
    if (context.auth.isSignedIn()) throw redirect({ href: safeRedirect(search.next), replace: true });
  },
  component: RegisterRoute,
});

function RegisterRoute() {
  const { next } = Route.useSearch();
  const navigate = useNavigate();
  return (
    <RegisterScreen
      onRegistered={() => navigate({ href: safeRedirect(next), replace: true })}
      signInLink={
        <Link
          to="/login"
          search={{ next }}
          className="text-label text-accent-text underline underline-offset-4"
        >
          Sign in
        </Link>
      }
    />
  );
}
