import { type ComponentProps, type ReactNode, useId } from "react";
import { cn } from "@/shared/lib/cn";

/** The text-input look, shared by Field and inputs laid out differently (e.g. an input beside a button). */
export function inputStyles({
  invalid = false,
  trailing = false,
}: {
  invalid?: boolean;
  trailing?: boolean;
} = {}) {
  return cn(
    "h-12 w-full rounded-control border-2 bg-surface px-4 text-body text-ink",
    "transition-colors duration-100 ease-hr placeholder:text-muted",
    invalid ? "border-danger-fill" : "border-muted focus:border-ink",
    trailing ? "pr-14" : null,
  );
}

type FieldProps = ComponentProps<"input"> & {
  label: string;
  /** Shown under the input in danger colors; also sets aria-invalid. */
  error?: string | undefined;
  /** Help content under the input (text, or a checklist). Linked with aria-describedby. */
  help?: ReactNode;
  /** A control inside the input's right edge, e.g. a show-password button. */
  trailing?: ReactNode;
};

export function Field({ label, error, help, trailing, id, className, ...input }: FieldProps) {
  const generated = useId();
  const inputId = id ?? generated;
  const errorId = `${inputId}-error`;
  const helpId = `${inputId}-help`;
  const describedBy = [error ? errorId : null, help ? helpId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <label htmlFor={inputId} className="text-label text-ink">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={inputStyles({ invalid: Boolean(error), trailing: Boolean(trailing) })}
          {...input}
        />
        {trailing ? <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div> : null}
      </div>
      {error ? (
        <p
          id={errorId}
          className="animate-fade-in rounded-control bg-danger-bg px-3 py-2 text-small text-danger-fg"
        >
          {error}
        </p>
      ) : null}
      {help ? <div id={helpId}>{help}</div> : null}
    </div>
  );
}
