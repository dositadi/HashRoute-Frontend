import { useId } from "react";
import { cn } from "@/shared/lib/cn";

/*
 * Flat geometric shapes pinned to the page edges (auth pages). Built from the design system's Cover:
 * a violet ticket stub with a perforation of canvas-coloured dots, lavender blocks, and small teal and
 * coral signals. Pure decoration: hidden from assistive tech, and hidden below `lg` where it would
 * crowd the form.
 */
export function EdgeCollage({ className }: { className?: string }) {
  // useId output contains characters that are awkward inside url(#…); keep it to [A-Za-z0-9_-].
  const clip = `collage-${useId().replace(/[^\w-]/g, "")}`;
  const perforation = Array.from({ length: 7 }, (_, i) => 14 + i * 28);

  return (
    <div aria-hidden className={cn("pointer-events-none hidden lg:block", className)}>
      <svg aria-hidden viewBox="0 0 200 760" className="absolute top-0 left-0 w-40 xl:w-50">
        <path d="M0 0A200 200 0 0 1 200 200V380H0Z" className="fill-art-violet" />
        <rect y="380" width="200" height="180" className="fill-art-mist" />
        {perforation.map((cx) => (
          <circle key={cx} cx={cx} cy="380" r="6" className="fill-canvas" />
        ))}
        <circle cx="150" cy="470" r="10" className="fill-active-mark" />
        <rect y="560" width="200" height="200" className="fill-art-paper" />
        <path d="M0 560A200 200 0 0 1 200 760H0Z" className="fill-art-lavender" />
      </svg>

      <svg aria-hidden viewBox="0 0 240 720" className="absolute right-0 bottom-0 w-40 xl:w-48">
        <defs>
          <clipPath id={clip}>
            <circle cx="240" cy="240" r="240" />
          </clipPath>
        </defs>
        <rect width="240" height="480" className="fill-art-paper" />
        <circle cx="240" cy="240" r="240" className="fill-art-violet" />
        <path d="M0 480H240V120Z" clipPath={`url(#${clip})`} className="fill-art-violet-deep" />
        <rect y="480" width="240" height="240" className="fill-art-lavender" />
        <circle cx="120" cy="600" r="120" className="fill-art-mist" />
        <circle cx="40" cy="520" r="8" className="fill-danger-fill" />
      </svg>
    </div>
  );
}
