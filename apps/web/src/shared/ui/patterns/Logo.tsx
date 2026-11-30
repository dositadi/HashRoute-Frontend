import { cn } from "@/shared/lib/cn";

/** The HashRoute mark (a # in a violet tile) and wordmark. Decorative mark; the text is the name. */
export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-3 text-h3 text-ink", className)}>
      <svg viewBox="0 0 32 32" aria-hidden className="size-8 shrink-0">
        <rect width="32" height="32" rx="8" className="fill-primary" />
        <path
          d="M12 7l-2 18M22 7l-2 18M7 12.5h19M6 19.5h19"
          className="stroke-on-primary"
          strokeWidth="2.6"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      {/* compact: the wordmark gives way to navigation on phones; the mark stays. */}
      <span className={cn(compact ? "sr-only sm:not-sr-only" : null)}>HashRoute</span>
    </span>
  );
}
