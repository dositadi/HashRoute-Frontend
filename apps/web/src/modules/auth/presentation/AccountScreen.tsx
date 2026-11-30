import { SignOutIcon } from "@phosphor-icons/react";
import { useSuspenseQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { Sheet } from "@/shared/ui/patterns/Sheet";
import { SiteFooter } from "@/shared/ui/patterns/SiteFooter";
import { ThemeToggle } from "@/shared/ui/patterns/ThemeToggle";
import { Button } from "@/shared/ui/primitives/Button";
import { useAuth } from "./auth-context";
import { meQueryOptions, useSignOut } from "./queries";

const memberSince = new Intl.DateTimeFormat(undefined, { dateStyle: "long" });

/** `/app/account`: who you are, how the app looks, and the way out. */
export function AccountScreen({ onSignedOut }: { onSignedOut: () => void }) {
  const auth = useAuth();
  const { data: me } = useSuspenseQuery(meQueryOptions(auth));
  const signOut = useSignOut();

  return (
    <>
      <title>Account · HashRoute</title>
      <Sheet tone="canvas" first className="pt-8 md:pt-14" aria-labelledby="account-title">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <h1 id="account-title" className="text-h1">
              Account
            </h1>
            <p className="mt-4 text-body text-muted">Your profile, and how HashRoute looks on this device.</p>
          </div>

          <div className="flex flex-col gap-12 lg:col-span-8">
            <Section title="Profile">
              <dl className="divide-y divide-stroke border-y border-stroke">
                <Row term="Name">{me.name}</Row>
                <Row term="Email">{me.email}</Row>
                <Row term="Member since">{memberSince.format(me.memberSince)}</Row>
              </dl>
            </Section>

            <Section title="Appearance">
              <p className="text-body text-muted">System follows your device's light or dark setting.</p>
              <ThemeToggle className="mt-4" />
            </Section>

            <Section title="Sign out">
              <p className="text-body text-muted">Signs you out in this browser. Your links keep working.</p>
              <Button
                variant="secondary"
                className="mt-4"
                onClick={() => {
                  signOut();
                  onSignedOut();
                }}
              >
                <SignOutIcon aria-hidden className="size-4" />
                Sign out
              </Button>
            </Section>
          </div>
        </div>
      </Sheet>
      <SiteFooter />
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 text-h3">{title}</h2>
      {children}
    </section>
  );
}

function Row({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
      <dt className="text-small text-muted">{term}</dt>
      <dd className="min-w-0 text-body break-words">{children}</dd>
    </div>
  );
}
