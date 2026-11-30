import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { cn } from "@/shared/lib/cn";
import { buttonStyles } from "@/shared/ui/primitives/Button";

type CopyButtonProps = {
  text: string;
  /** "icon": a 44px icon button (tickets). "labeled": a secondary button with words (detail page). */
  look?: "icon" | "labeled";
  className?: string;
};

/** Copy → check and "Copied" for 1.5 s, then back (§7). The result is announced politely. */
export function CopyButton({ text, look = "icon", className }: CopyButtonProps) {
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
  const icon = <Icon aria-hidden className="size-5" weight={copied ? "bold" : "regular"} />;

  return (
    <>
      {look === "icon" ? (
        <button
          type="button"
          onClick={copy}
          aria-label="Copy short link"
          className={cn(
            "inline-flex size-11 shrink-0 items-center justify-center rounded-control transition-colors duration-100 ease-hr",
            copied ? "bg-active-bg text-active-fg" : "text-ink-2 hover:bg-sunken",
            className,
          )}
        >
          {icon}
        </button>
      ) : (
        <button
          type="button"
          onClick={copy}
          className={cn(
            buttonStyles({ variant: "secondary" }),
            copied ? "border-active-fg bg-active-bg text-active-fg" : null,
            className,
          )}
        >
          {icon}
          {/* Both labels share one grid cell, so the button keeps the longer one's width and never jumps. */}
          <span className="grid text-left">
            <span className={cn("col-start-1 row-start-1", copied ? "invisible" : null)}>
              Copy short link
            </span>
            <span
              aria-hidden={!copied}
              className={cn("col-start-1 row-start-1", copied ? null : "invisible")}
            >
              Copied
            </span>
          </span>
        </button>
      )}
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </>
  );
}
