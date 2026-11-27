import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/cn";

/** Also used to style links that look like buttons (`<Link className={buttonStyles(...)}>`). */
export const buttonStyles = cva(
  [
    "inline-flex h-11 items-center justify-center gap-2 rounded-control px-5 text-label",
    "transition-colors duration-100 ease-hr select-none",
    "disabled:cursor-not-allowed disabled:opacity-40",
  ],
  {
    variants: {
      variant: {
        // Ecto's radial fill; hover swaps to a flat, darker violet. No scale, no lift.
        primary: [
          "text-on-primary",
          "bg-[radial-gradient(circle_at_50%_0%,var(--color-primary-glow),var(--color-primary-edge))]",
          "enabled:hover:bg-none enabled:hover:bg-primary-hover",
        ],
        secondary: "border-2 border-ink bg-transparent text-ink enabled:hover:bg-sunken",
        // Text on coral is always ink-fixed (white fails contrast).
        danger: "bg-danger-fill text-ink-fixed enabled:hover:bg-danger-bg",
      },
      block: { true: "w-full", false: "" },
    },
    defaultVariants: { variant: "primary", block: false },
  },
);

type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonStyles> & {
    /** While true the button stays in place, disables, and shows `pendingLabel` ("Signing in…"). */
    pending?: boolean;
    pendingLabel?: string;
  };

export function Button({
  variant,
  block,
  pending = false,
  pendingLabel,
  disabled,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={cn(buttonStyles({ variant, block }), className)}
      {...props}
    >
      {pending && pendingLabel ? pendingLabel : children}
    </button>
  );
}
