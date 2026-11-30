import { ArrowRightIcon } from "@phosphor-icons/react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link as RouterLink } from "@tanstack/react-router";
import { cn } from "@/shared/lib/cn";
import { ColorPanel } from "@/shared/ui/patterns/ColorPanel";
import { Sheet } from "@/shared/ui/patterns/Sheet";
import { SiteFooter } from "@/shared/ui/patterns/SiteFooter";
import { StatNumerals } from "@/shared/ui/patterns/StatNumerals";
import { Notice } from "@/shared/ui/primitives/Notice";
import { createdWithin, type Link } from "../domain/link";
import { CreateLinkBar } from "./CreateLinkBar";
import { LinkList, LinkListPlaceholder } from "./LinkList";
import { LinkTicket } from "./LinkTicket";
import { useLinks } from "./links-context";
import { linksQueryOptions } from "./queries";

/** How many of the newest links the dashboard shows before "See all". */
const RECENT = 5;

// accent-text only at 16px or larger (contrast rule), so text-body.
const linkText =
  "inline-flex items-center gap-1.5 text-body text-accent-text underline-offset-4 hover:underline";

type DashboardScreenProps = {
  /** First name to greet; the route reads the profile. */
  name: string;
  /** A URL pasted on the landing page before signing in. */
  pendingUrl?: string | undefined;
  /** Called once that URL is shortened, so the route can drop ?url= from the address bar. */
  onPendingUrlUsed?: () => void;
  /** Where short links live (PUBLIC_BASE_URL), for the empty state's sample ticket. */
  shortLinkBase: string;
};

/** `/app`, the landing page after sign-in: make a link, see the newest ones. */
export function DashboardScreen({ name, pendingUrl, onPendingUrlUsed, shortLinkBase }: DashboardScreenProps) {
  const links = useLinks();
  const { data: all } = useSuspenseQuery(linksQueryOptions(links));
  const recent = all.slice(0, RECENT);
  const thisWeek = createdWithin(all, 7, new Date());

  return (
    <>
      <title>Your links · HashRoute</title>

      <Sheet tone="canvas" first className="pt-8 md:pt-14" aria-labelledby="dashboard-title">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end lg:gap-16">
          <div className="lg:col-span-7">
            <p className="text-body-lg text-muted">Hi, {name}</p>
            <h1 id="dashboard-title" className="mt-3 text-h1">
              Long link in, <span className="text-accent-text">short</span> link out.
            </h1>
            {pendingUrl ? (
              <Notice tone="attention" className="mt-8">
                We kept the link you pasted on the home page. Press Shorten link when you're ready.
              </Notice>
            ) : null}
            <CreateLinkBar
              className="mt-8"
              initialUrl={pendingUrl}
              onCreated={pendingUrl ? onPendingUrlUsed : undefined}
            />
          </div>

          {/* Real counts only; with no links there's nothing to count, so nothing is shown. */}
          {all.length > 0 ? (
            <StatNumerals
              className="lg:col-span-5 lg:justify-end lg:pb-10"
              stats={[
                { value: all.length, caption: all.length === 1 ? "active link" : "active links" },
                { value: thisWeek, caption: "made in the last 7 days" },
              ]}
            />
          ) : null}
        </div>
      </Sheet>

      <Sheet tone="sunken" aria-labelledby="recent-title">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <h2 id="recent-title" className="text-h2">
              {all.length > 0 ? "Newest links" : "Nothing here yet"}
            </h2>
            {all.length > RECENT ? (
              <>
                <p className="mt-4 text-body text-muted">
                  The {RECENT} you made most recently. The rest are one click away.
                </p>
                <RouterLink to="/app/links" className={cn(linkText, "mt-6 py-2")}>
                  See all {all.length} links
                  <ArrowRightIcon aria-hidden className="size-4" />
                </RouterLink>
              </>
            ) : all.length > 0 ? (
              <p className="mt-4 text-body text-muted">Copy one, open its details, or retire it.</p>
            ) : null}
          </div>

          <div className="lg:col-span-8">
            <LinkList
              links={recent}
              label="Newest links"
              empty={<EmptyState shortLinkBase={shortLinkBase} />}
            />
          </div>
        </div>
      </Sheet>

      <SiteFooter />
    </>
  );
}

/** The empty state is a ColorPanel with a real ticket on it and one sentence. */
function EmptyState({ shortLinkBase }: { shortLinkBase: string }) {
  const sample: Link = {
    id: "sample",
    shortCode: "aZ3k9Q",
    shortUrl: `${shortLinkBase}/aZ3k9Q`,
    originalUrl: "https://example.com/spring/collection/2026/landing-page",
    status: "active",
    createdAt: new Date(),
    expiresAt: null,
  };
  return (
    <ColorPanel tone="violet" className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
      <div className="md:col-span-5">
        <p className="text-micro uppercase">Sample</p>
        <p className="mt-3 text-body-lg text-pretty">
          Your first short link lands here. Paste a long one above to make it.
        </p>
      </div>
      <LinkTicket link={sample} floating className="md:col-span-7" />
    </ColorPanel>
  );
}

/** Shown while the list loads: the real layout with static placeholders. */
export function DashboardPending() {
  return (
    <>
      <Sheet tone="canvas" first className="pt-8 md:pt-14">
        <div className="lg:w-7/12">
          <div className="h-6 w-24 rounded-tick bg-sunken" />
          <div className="mt-4 h-10 w-full max-w-md rounded-tick bg-sunken" />
          <div className="mt-10 h-14 w-full rounded-control bg-sunken" />
        </div>
      </Sheet>
      <Sheet tone="sunken">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="h-8 w-40 rounded-tick bg-canvas lg:col-span-4" />
          <LinkListPlaceholder className="lg:col-span-8" />
        </div>
      </Sheet>
    </>
  );
}
