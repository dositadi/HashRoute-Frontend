import { InfoIcon, WarningCircleIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

type NoticeProps = {
  tone: "danger" | "attention";
  children: ReactNode;
  /** Small muted line, e.g. an error code for support. */
  meta?: ReactNode;
  className?: string;
};

/** One message above a form. Danger is announced immediately (role=alert), attention politely. */
export function Notice({ tone, children, meta, className }: NoticeProps) {
  const Icon = tone === "danger" ? WarningCircleIcon : InfoIcon;
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn(
        "flex animate-fade-in gap-3 rounded-control px-4 py-3 text-small",
        tone === "danger" ? "bg-danger-bg text-danger-fg" : "bg-attention-bg text-attention-fg",
        className,
      )}
    >
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" weight="bold" />
      <div className="flex flex-col gap-1">
        <p>{children}</p>
        {meta ? <p className="opacity-80">{meta}</p> : null}
      </div>
    </div>
  );
}
