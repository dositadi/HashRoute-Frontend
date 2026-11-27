import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { env } from "@/app/env";
import { LandingScreen } from "@/modules/home";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const { auth } = Route.useRouteContext();
  const navigate = useNavigate();
  const signedIn = auth.isSignedIn();

  return (
    <LandingScreen
      signedIn={signedIn}
      shortLinkBase={env.VITE_PUBLIC_BASE_URL}
      // Signed out: create an account first, and keep the pasted URL in ?url= so it isn't lost.
      onShorten={(url) =>
        navigate(signedIn ? { to: "/app", search: { url } } : { to: "/register", search: { url } })
      }
    />
  );
}
