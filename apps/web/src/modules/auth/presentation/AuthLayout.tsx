import type { ReactNode } from "react";
import { EdgeCollage } from "@/shared/ui/patterns/EdgeCollage";
import { Logo } from "@/shared/ui/patterns/Logo";

type AuthLayoutProps = {
  /** Browser tab title, without the " · HashRoute" suffix. */
  pageTitle: string;
  title: string;
  lead: string;
  children: ReactNode;
  /** The "switch to the other form" line at the bottom of the card. */
  footer: ReactNode;
};

/** Centered card on canvas with geometric shapes pinned to the page edges (inspiration: TidyCal login). */
export function AuthLayout({ pageTitle, title, lead, children, footer }: AuthLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <title>{`${pageTitle} · HashRoute`}</title>

      {/* The collage lives inside the content area so it stops above the footer. */}
      <div className="relative isolate flex flex-1 flex-col items-center overflow-hidden px-4 pt-12 pb-16 md:pt-20">
        <EdgeCollage className="absolute inset-0 -z-10" />
        <Logo />
        <section
          aria-labelledby="auth-title"
          className="mt-10 w-full max-w-auth rounded-card bg-surface p-6 shadow-card sm:p-10"
        >
          <h1 id="auth-title" className="text-h2">
            {title}
          </h1>
          <p className="mt-2 text-body text-pretty text-muted">{lead}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-8 border-t border-stroke pt-6 text-body text-muted">{footer}</div>
        </section>
      </div>

      <footer className="border-t border-stroke px-4 py-6 text-small text-muted md:px-6">
        <p className="mx-auto max-w-page">HashRoute · Short links you can say out loud.</p>
      </footer>
    </div>
  );
}
