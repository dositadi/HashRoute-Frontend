import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: SetupCheck,
});

// Temporary page that proves the tokens, fonts and theme work. Replaced by the landing page.
function SetupCheck() {
  return (
    <div className="mx-auto max-w-page px-4 py-24 md:px-6">
      <p className="text-micro uppercase text-muted">Project set up</p>
      <h1 className="mt-4 text-h1">
        Long links. <span className="text-accent-text">Short</span> trips.
      </h1>
      <p className="mt-6 max-w-measure text-body-lg text-muted">
        Tokens, theme and routing are wired. Next: the API client in{" "}
        <code className="font-mono text-code">packages/api</code>.
      </p>
    </div>
  );
}
