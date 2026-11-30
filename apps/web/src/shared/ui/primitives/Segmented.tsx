import { useId } from "react";
import { cn } from "@/shared/lib/cn";

type SegmentedProps<T extends string> = {
  /** Names the group for screen readers, e.g. "Sort links". */
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

/**
 * Segmented tabs (design system): two to four views of the same data. Built on native radio
 * buttons, so arrow keys, Tab and screen readers work without any script. The change is instant;
 * only the colors transition, over 100ms.
 */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: SegmentedProps<T>) {
  const name = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("inline-flex gap-1 rounded-control bg-segment-track p-1", className)}
    >
      {options.map((option) => (
        <label key={option.value} className="relative cursor-pointer">
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className="peer sr-only"
          />
          <span
            className={cn(
              "inline-flex h-9 items-center rounded-tick px-4 text-label whitespace-nowrap text-muted",
              "transition-colors duration-100 ease-hr hover:text-ink",
              "peer-checked:bg-surface peer-checked:text-on-selected",
              // The input is visually hidden, so its focus ring is drawn on the segment.
              "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus-ring",
            )}
          >
            {option.label}
          </span>
        </label>
      ))}
    </div>
  );
}
