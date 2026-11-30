import type { ErrorComponentProps } from "@tanstack/react-router";
import { isAuthError } from "@/modules/auth";
import { isLinkError, linkErrorCode } from "@/modules/links";
import { Button } from "@/shared/ui/primitives/Button";

/** The designed error state: what happened, a retry, and the code in small muted text for support. */
export function RouteError({ error, reset }: ErrorComponentProps) {
  const code = isLinkError(error)
    ? linkErrorCode(error)
    : isAuthError(error)
      ? "code" in error
        ? error.code
        : error.kind
      : "unknown";
  return (
    <div className="mx-auto max-w-page px-4 py-24 md:px-6">
      <h1 className="text-h2">This page didn't load</h1>
      <p className="mt-4 max-w-measure text-body text-muted">
        Check your connection, then try again. If it keeps happening, the HashRoute API may be down.
      </p>
      <Button variant="secondary" className="mt-8" onClick={reset}>
        Try again
      </Button>
      <p className="mt-4 text-small text-muted">Code: {code}</p>
    </div>
  );
}
