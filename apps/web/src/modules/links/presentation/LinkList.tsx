import { ArrowRightIcon } from "@phosphor-icons/react";
import { Link as RouterLink } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ReactNode, useRef, useState } from "react";
import { cn } from "@/shared/lib/cn";
import type { Link } from "../domain/link";
import { DeactivateLinkDialog } from "./DeactivateLinkDialog";
import { LinkTicket } from "./LinkTicket";

// Ecto's easing, 200ms spatial (§7).
const EASE = [0.445, 0.05, 0.55, 0.95] as const;

const actionStyles =
  "inline-flex h-11 items-center gap-1.5 rounded-control px-3 text-label transition-colors duration-100 ease-hr";

type LinkListProps = {
  links: readonly Link[];
  /** Names the list for screen readers, e.g. "Newest links". */
  label: string;
  /**
   * Shown when `links` is empty. Rendered here, not instead of the list, so deactivating the last
   * link keeps the dialog, the announcement and the focus target mounted.
   */
  empty?: ReactNode;
  className?: string;
};

/**
 * Tickets that enter at the top when created and collapse out when deactivated (height + opacity,
 * 200ms; instant under reduced motion). The confirm dialog lives here, outside the items, so a
 * ticket collapsing never takes an open dialog with it.
 */
export function LinkList({ links, label, empty, className }: LinkListProps) {
  const reduceMotion = useReducedMotion();
  const [toDeactivate, setToDeactivate] = useState<Link | null>(null);
  const [announcement, setAnnouncement] = useState("");
  // After a deactivation the opener is collapsing away, so focus lands here instead of on <body>.
  const containerRef = useRef<HTMLDivElement>(null);
  const justDeactivated = useRef(false);
  const transition = { duration: reduceMotion ? 0 : 0.2, ease: EASE };

  return (
    <div ref={containerRef} tabIndex={-1} className={className}>
      <ul aria-label={label} className="flex flex-col">
        <AnimatePresence initial={false}>
          {links.map((link) => (
            <motion.li
              key={link.id}
              layout={reduceMotion ? false : "position"}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={transition}
              // Spacing lives inside the item (not `gap`), so the collapse animates it away too.
              className="overflow-hidden"
            >
              <div className="pb-4">
                <LinkTicket
                  link={link}
                  actions={
                    <>
                      <RouterLink
                        to="/app/links/$id"
                        params={{ id: link.id }}
                        aria-label={`Details for ${link.shortCode}`}
                        className={cn(actionStyles, "text-ink hover:bg-sunken")}
                      >
                        Details
                        <ArrowRightIcon aria-hidden className="size-4" />
                      </RouterLink>
                      <button
                        type="button"
                        onClick={() => setToDeactivate(link)}
                        aria-label={`Deactivate ${link.shortCode}`}
                        className={cn(
                          actionStyles,
                          "ml-auto text-muted hover:bg-danger-bg hover:text-danger-fg",
                        )}
                      >
                        Deactivate
                      </button>
                    </>
                  }
                />
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {links.length === 0 ? empty : null}

      <DeactivateLinkDialog
        link={toDeactivate}
        onClose={() => setToDeactivate(null)}
        onDeactivated={(link) => {
          justDeactivated.current = true;
          setAnnouncement(`Deactivated ${link.shortCode}.`);
        }}
        focusAfterClose={() => {
          const target = justDeactivated.current ? containerRef.current : null;
          justDeactivated.current = false;
          return target;
        }}
      />
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}

/** Loading state: static placeholders in the real layout. No shimmer (§6.7). */
export function LinkListPlaceholder({ count = 3, className }: { count?: number; className?: string }) {
  return (
    <div aria-hidden className={cn("flex flex-col gap-4", className)}>
      {Array.from({ length: count }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders never reorder
        <div key={i} className="rounded-card border border-l-3 border-stroke bg-surface p-5 sm:p-6">
          <div className="h-7 w-28 rounded-tick bg-sunken" />
          <div className="mt-4 h-4 w-48 rounded-tick bg-sunken" />
          <div className="mt-5 h-3 w-64 max-w-full rounded-tick bg-sunken" />
          <div className="mt-2 h-3 w-24 rounded-tick bg-sunken" />
        </div>
      ))}
    </div>
  );
}
