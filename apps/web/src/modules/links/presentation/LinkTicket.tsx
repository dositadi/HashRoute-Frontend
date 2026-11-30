import { GlobeSimpleIcon } from "@phosphor-icons/react";
import { type ReactNode, useState } from "react";
import { cn } from "@/shared/lib/cn";
import { faviconUrl, middleTruncate, withoutScheme } from "@/shared/lib/url-display";
import { StatusChip } from "@/shared/ui/primitives/StatusChip";
import type { Link } from "../domain/link";
import { CopyButton } from "./CopyButton";

const created = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

type LinkTicketProps = {
  link: Link;
  /** On a ColorPanel: gets the float shadow. */
  floating?: boolean;
  /** A row of actions under a hairline (e.g. "Details", "Deactivate"). */
  actions?: ReactNode;
  className?: string;
};

/** The hero object: one short link, ready to copy. */
export function LinkTicket({ link, floating = false, actions, className }: LinkTicketProps) {
  const active = link.status === "active";
  const statusWord = active ? "Active" : "Expired";
  const original = withoutScheme(link.originalUrl);

  return (
    <article
      aria-label={`Short link ${link.shortCode}, ${statusWord.toLowerCase()}`}
      className={cn(
        "rounded-card border border-l-3 border-stroke bg-surface p-5 text-ink sm:p-6",
        active ? "border-l-active-mark" : "border-l-danger-fill",
        floating ? "shadow-float" : null,
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <p className="font-mono text-code-lg break-all">{link.shortCode}</p>
        <StatusChip tone={active ? "active" : "danger"}>{statusWord}</StatusChip>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <p className="min-w-0 truncate font-mono text-code text-accent-text">
          {withoutScheme(link.shortUrl)}
        </p>
        <CopyButton text={link.shortUrl} />
      </div>

      <div className="mt-4 flex items-center gap-2 text-small text-muted">
        <Favicon url={link.originalUrl} />
        <span className="min-w-0 truncate" title={link.originalUrl}>
          {middleTruncate(original, 40)}
        </span>
      </div>
      <p className="mt-1 text-small text-muted">Created {created.format(link.createdAt)}</p>

      {actions ? (
        <div className="mt-4 -mb-2 flex flex-wrap items-center gap-2 border-t border-stroke pt-2">
          {actions}
        </div>
      ) : null}
    </article>
  );
}

export function Favicon({ url, className }: { url: string; className?: string }) {
  const src = faviconUrl(url);
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <GlobeSimpleIcon aria-hidden className={cn("size-4 shrink-0", className)} />;
  return (
    <img
      src={src}
      alt=""
      width={16}
      height={16}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={cn("size-4 shrink-0 rounded-tick", className)}
    />
  );
}
