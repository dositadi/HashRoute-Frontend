import { cn } from "@/shared/lib/cn";

type Stat = { value: number; caption: string };

/**
 * Large light numbers with a small muted caption below. Real counts only: with no data, the caller
 * renders nothing, never a zero or a placeholder (design system: StatNumeral).
 */
export function StatNumerals({ stats, className }: { stats: readonly Stat[]; className?: string }) {
  return (
    <dl className={cn("flex flex-wrap gap-x-12 gap-y-6", className)}>
      {stats.map((stat) => (
        // dt after dd visually (caption under the number), but read caption-first for meaning.
        <div key={stat.caption} className="flex flex-col-reverse gap-2">
          <dt className="text-small text-muted">{stat.caption}</dt>
          <dd className="text-numeral tabular-nums">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}
