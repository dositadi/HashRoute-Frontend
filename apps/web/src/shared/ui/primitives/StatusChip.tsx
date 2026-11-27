import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

const tones = {
  active: { chip: "bg-active-bg text-active-fg", dot: "bg-active-mark" },
  danger: { chip: "bg-danger-bg text-danger-fg", dot: "bg-danger-fill" },
  attention: { chip: "bg-attention-bg text-attention-fg", dot: "bg-attention-fill" },
} as const;

/** A status as a word with a dot. The word is required: the dot colors are too light to carry meaning alone. */
export function StatusChip({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-pill px-2.5 py-1 text-micro uppercase",
        tones[tone].chip,
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-pill", tones[tone].dot)} />
      {children}
    </span>
  );
}
