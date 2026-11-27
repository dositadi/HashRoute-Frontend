import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

type SheetProps = {
  tone: "canvas" | "sunken";
  /** The first sheet sits flat; every later one overlaps the previous by its corner radius. */
  first?: boolean;
  as?: "section" | "footer" | "div";
  className?: string;
  children: ReactNode;
  "aria-labelledby"?: string;
};

/**
 * Pages are a stack of sheets (canvas → sunken → canvas) with rounded top corners, each overlapping
 * the one above. They replace boxed sections and dividers (Web Frontend Rules §6.4).
 */
export function Sheet({
  tone,
  first = false,
  as: Tag = "section",
  className,
  children,
  ...aria
}: SheetProps) {
  return (
    <Tag
      {...aria}
      className={cn(
        "relative pt-16 pb-24 md:pt-24 md:pb-34",
        tone === "canvas" ? "bg-canvas" : "bg-sunken",
        first ? null : "-mt-8 rounded-t-sheet-sm md:-mt-10 md:rounded-t-sheet",
        className,
      )}
    >
      <div className="mx-auto max-w-page px-4 md:px-6">{children}</div>
    </Tag>
  );
}
