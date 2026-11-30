import { ArrowLeftIcon, ArrowSquareOutIcon } from "@phosphor-icons/react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link as RouterLink } from "@tanstack/react-router";
import { type ReactNode, useState } from "react";
import { cn } from "@/shared/lib/cn";
import { ColorPanel } from "@/shared/ui/patterns/ColorPanel";
import { Sheet } from "@/shared/ui/patterns/Sheet";
import { SiteFooter } from "@/shared/ui/patterns/SiteFooter";
import { Button, buttonStyles } from "@/shared/ui/primitives/Button";
import { Notice } from "@/shared/ui/primitives/Notice";
import type { Link } from "../domain/link";
import { CopyButton } from "./CopyButton";
import { DeactivateLinkDialog } from "./DeactivateLinkDialog";
import { Favicon, LinkTicket } from "./LinkTicket";
import { useLinks } from "./links-context";
import { linkQueryOptions } from "./queries";

const longDate = new Intl.DateTimeFormat(undefined, { dateStyle: "long", timeStyle: "short" });

const backLink =
  "inline-flex h-11 items-center gap-2 rounded-control text-body text-accent-text underline-offset-4 hover:underline";

type LinkDetailScreenProps = {
  id: string;
  /** After a confirmed deactivation; the route leaves the page and says so in a toast. */
  onDeactivated: (link: Link) => void;
};

/** `/app/links/$id`: one link, in full, with Open, Copy and Deactivate. */
export function LinkDetailScreen({ id, onDeactivated }: LinkDetailScreenProps) {
  const links = useLinks();
  const { data: link } = useSuspenseQuery(linkQueryOptions(links, id));
  const [confirming, setConfirming] = useState(false);
  const active = link.status === "active";

  return (
    <>
      <title>{`${link.shortCode} · HashRoute`}</title>

      <Sheet tone="canvas" first className="pt-6 md:pt-10" aria-labelledby="detail-title">
        <RouterLink to="/app/links" className={backLink}>
          <ArrowLeftIcon aria-hidden className="size-4" />
          All links
        </RouterLink>

        <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <h1 id="detail-title" className="text-h1">
              Link <span className="font-mono">{link.shortCode}</span>
            </h1>

            <dl className="mt-10 divide-y divide-stroke border-y border-stroke">
              <Row term="Short link">
                <span className="font-mono text-code break-all text-ink">{link.shortUrl}</span>
              </Row>
              <Row term="Goes to">
                <span className="flex items-start gap-2">
                  <Favicon url={link.originalUrl} className="mt-1" />
                  <span className="min-w-0 break-all text-ink">{link.originalUrl}</span>
                </span>
              </Row>
              <Row term="Created">{longDate.format(link.createdAt)}</Row>
              <Row term="Expires">
                {link.expiresAt ? longDate.format(link.expiresAt) : "Never, until you deactivate it"}
              </Row>
            </dl>

            {active ? (
              <div className="mt-10 flex flex-wrap gap-3">
                <a
                  href={link.shortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonStyles({ variant: "primary" })}
                >
                  Open short link
                  <ArrowSquareOutIcon aria-hidden className="size-4" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
                <CopyButton text={link.shortUrl} look="labeled" />
                <Button variant="danger" className="sm:ml-auto" onClick={() => setConfirming(true)}>
                  Deactivate
                </Button>
              </div>
            ) : (
              <Notice tone="attention" className="mt-10">
                This link is deactivated. Its short link no longer opens anything.
              </Notice>
            )}
          </div>

          <ColorPanel tone={active ? "violet" : "coral"} className="lg:col-span-5 lg:self-start">
            <p className="text-micro uppercase">{active ? "Ready to share" : "Retired"}</p>
            <LinkTicket link={link} floating className="mt-4" />
            <p className="mt-6 text-body text-pretty">
              {active
                ? "Codes are case-sensitive. Read it out letter by letter, or just send the link."
                : "Deactivated links are permanent. Make a new one if you need it again."}
            </p>
          </ColorPanel>
        </div>
      </Sheet>

      <SiteFooter />

      <DeactivateLinkDialog
        link={confirming ? link : null}
        onClose={() => setConfirming(false)}
        onDeactivated={onDeactivated}
      />
    </>
  );
}

function Row({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-[8rem_1fr] sm:gap-6">
      <dt className="text-small text-muted">{term}</dt>
      <dd className="min-w-0 text-body">{children}</dd>
    </div>
  );
}

/** For an unknown id, or a link that was deactivated (the API stops returning those). */
export function LinkNotFound() {
  return (
    <>
      <title>Link not found · HashRoute</title>
      <Sheet tone="canvas" first className="pt-8 md:pt-14" aria-labelledby="missing-title">
        <ColorPanel tone="coral" className="max-w-3xl">
          <h1 id="missing-title" className="text-h1">
            This link isn't in your list
          </h1>
          <p className="mt-4 max-w-measure text-body-lg text-pretty">
            It may have been deactivated, or the address has a typo. Deactivated links don't come back.
          </p>
          <RouterLink
            to="/app/links"
            className={cn(buttonStyles({ variant: "secondary" }), "mt-8 border-ink-fixed text-ink-fixed")}
          >
            See all your links
          </RouterLink>
        </ColorPanel>
      </Sheet>
      <SiteFooter />
    </>
  );
}

export function LinkDetailPending() {
  return (
    <Sheet tone="canvas" first className="pt-6 md:pt-10">
      <div className="h-11 w-24 rounded-tick bg-sunken" />
      <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <div className="h-11 w-64 max-w-full rounded-tick bg-sunken" />
          <div className="mt-10 h-56 rounded-card bg-sunken" />
        </div>
        <div className="h-80 rounded-panel bg-sunken lg:col-span-5" />
      </div>
    </Sheet>
  );
}
