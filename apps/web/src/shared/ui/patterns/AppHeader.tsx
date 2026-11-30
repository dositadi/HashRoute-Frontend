import type { ReactNode } from "react";

/** Navigation link look for AppHeader. Active state comes from the router's data-status="active". */
export const navLinkStyles =
  "inline-flex h-11 items-center rounded-control px-3 text-body whitespace-nowrap text-muted transition-colors duration-100 ease-hr hover:text-ink data-[status=active]:bg-selected data-[status=active]:text-on-selected";

/** The signed-in top bar: the brand (a link home) on the left, the app's few destinations on the right. */
export function AppHeader({ brand, children }: { brand: ReactNode; children: ReactNode }) {
  return (
    <header className="bg-canvas">
      <div className="mx-auto flex max-w-page items-center justify-between gap-4 px-4 py-5 md:px-6">
        {brand}
        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
          {children}
        </nav>
      </div>
    </header>
  );
}
