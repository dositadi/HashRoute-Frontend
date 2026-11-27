import { CheckIcon, CopyIcon, GlobeSimpleIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { cn } from "@/shared/lib/cn";
import { faviconUrl, middleTruncate, withoutScheme } from "@/shared/lib/url-display";
import { StatusChip } from "@/shared/ui/primitives/StatusChip";
import type { Link } from "../domain/link";

const created = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

type LinkTicketProps = {
  link: Link;
  /** On a ColorPanel: gets the float shadow. */
  floating?: boolean;
  className?: string;
};

/** The hero object: one short link, ready to copy. */
export function LinkTicket({ link, floating = false, className }: LinkTicketProps) {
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
    </article>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard blocked (permissions, insecure context): the URL is still selectable text.
    }
  }

  const Icon = copied ? CheckIcon : CopyIcon;
  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label="Copy short link"
        className={cn(
          "inline-flex size-11 shrink-0 items-center justify-center rounded-control transition-colors duration-100 ease-hr",
          copied ? "bg-active-bg text-active-fg" : "text-ink-2 hover:bg-sunken",
        )}
      >
        <Icon aria-hidden className="size-5" weight={copied ? "bold" : "regular"} />
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </>
  );
}

function Favicon({ url }: { url: string }) {
  const src = faviconUrl(url);
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <GlobeSimpleIcon aria-hidden className="size-4 shrink-0" />;
  return (
    <img
      src={src}
      alt=""
      width={16}
      height={16}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="size-4 shrink-0 rounded-tick"
    />
  );
}
