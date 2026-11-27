import { SignOutIcon } from "@phosphor-icons/react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { middleTruncate, withoutScheme } from "@/shared/lib/url-display";
import { Button } from "@/shared/ui/primitives/Button";
import { Notice } from "@/shared/ui/primitives/Notice";
import { useAuth } from "./auth-context";
import { meQueryOptions, useSignOut } from "./queries";

const memberSince = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

/** Temporary landing page after sign-in. Replaced by the links dashboard. */
type AccountPreviewProps = {
  onSignedOut: () => void;
  /** A URL pasted on the landing page before signing in. */
  pendingUrl?: string | undefined;
};

export function AccountPreview({ onSignedOut, pendingUrl }: AccountPreviewProps) {
  const auth = useAuth();
  const { data: me } = useSuspenseQuery(meQueryOptions(auth));
  const signOut = useSignOut();

  return (
    <div className="mx-auto max-w-page px-4 py-16 md:px-6 md:py-24">
      <title>Your links · HashRoute</title>
      <p className="text-micro uppercase text-muted">Signed in</p>
      <h1 className="mt-4 text-h1">Hi, {me.name}</h1>
      <p className="mt-4 max-w-measure text-body-lg text-muted">
        {me.email} · member since {memberSince.format(me.memberSince)}. Your links dashboard comes next.
      </p>
      {pendingUrl ? (
        <Notice tone="attention" className="mt-8 max-w-measure">
          Saved for when link creation lands:{" "}
          <span className="font-mono">{middleTruncate(withoutScheme(pendingUrl), 48)}</span>
        </Notice>
      ) : null}
      <Button
        variant="secondary"
        className="mt-8"
        onClick={() => {
          signOut();
          onSignedOut();
        }}
      >
        <SignOutIcon aria-hidden className="size-4" />
        Sign out
      </Button>
    </div>
  );
}
