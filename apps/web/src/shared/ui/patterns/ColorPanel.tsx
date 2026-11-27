import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

const tones = {
  violet: "bg-panel-violet text-on-primary",
  teal: "bg-panel-teal text-ink-fixed",
  coral: "bg-panel-coral text-ink-fixed",
} as const;

/** A big color block that shows real components instead of an illustration. One per screen. */
export function ColorPanel({
  tone,
  children,
  className,
}: {
  tone: keyof typeof tones;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-panel px-6 py-10 sm:px-8 sm:py-12", tones[tone], className)}>{children}</div>
  );
}
