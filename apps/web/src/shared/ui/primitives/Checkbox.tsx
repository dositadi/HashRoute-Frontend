import { CheckIcon } from "@phosphor-icons/react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

type CheckboxProps = Omit<ComponentProps<"input">, "type"> & { label: ReactNode };

/** A native checkbox (keyboard, forms and screen readers for free), drawn with our tokens. */
export function Checkbox({ label, className, ...input }: CheckboxProps) {
  return (
    <label
      className={cn("inline-flex min-h-11 cursor-pointer items-center gap-3 text-body text-ink", className)}
    >
      <span className="relative inline-flex size-5 shrink-0">
        <input
          type="checkbox"
          className={cn(
            "peer size-5 cursor-pointer appearance-none rounded-tick border-2 border-ink bg-surface",
            "transition-colors duration-100 ease-hr checked:border-primary checked:bg-primary",
          )}
          {...input}
        />
        <CheckIcon
          weight="bold"
          aria-hidden
          className="pointer-events-none absolute inset-0 m-auto size-3.5 text-on-primary opacity-0 peer-checked:opacity-100"
        />
      </span>
      <span>{label}</span>
    </label>
  );
}
