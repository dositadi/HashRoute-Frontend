import { Link as RouterLink } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { checkLongUrl, type Link, LinkTicket } from "@/modules/links";
import { cn } from "@/shared/lib/cn";
import { ColorPanel } from "@/shared/ui/patterns/ColorPanel";
import { Logo } from "@/shared/ui/patterns/Logo";
import { Sheet } from "@/shared/ui/patterns/Sheet";
import { SiteFooter } from "@/shared/ui/patterns/SiteFooter";
import { buttonStyles } from "@/shared/ui/primitives/Button";
import { StatusChip } from "@/shared/ui/primitives/StatusChip";
import { PasteLinkForm } from "./PasteLinkForm";

type LandingScreenProps = {
  signedIn: boolean;
  /** Where short links live (PUBLIC_BASE_URL), so the example looks like the real thing. */
  shortLinkBase: string;
  onShorten: (url: string) => void;
};

// accent-text only at 16px or larger (contrast rule), so text-body, not text-label.
const linkText = "text-body text-accent-text underline-offset-4 hover:underline";

export function LandingScreen({ signedIn, shortLinkBase, onShorten }: LandingScreenProps) {
  const example: Link = {
    id: "example",
    shortCode: "aZ3k9Q",
    shortUrl: `${shortLinkBase}/aZ3k9Q`,
    originalUrl: "https://example.com/spring/collection/2026/landing-page",
    status: "active",
    createdAt: new Date(),
    expiresAt: null,
  };

  return (
    <>
      <title>HashRoute · Short links you can say out loud</title>

      <header className="bg-canvas">
        <div className="mx-auto flex max-w-page items-center justify-between gap-4 px-4 py-5 md:px-6">
          <RouterLink to="/" aria-label="HashRoute home" className="rounded-control">
            <Logo />
          </RouterLink>
          <nav aria-label="Account" className="flex items-center gap-2 sm:gap-4">
            {signedIn ? (
              <RouterLink
                to="/app"
                className={cn(buttonStyles({ variant: "secondary" }), "whitespace-nowrap")}
              >
                Your links
              </RouterLink>
            ) : (
              <>
                <RouterLink to="/login" className={cn(linkText, "px-2 py-3 whitespace-nowrap")}>
                  Sign in
                </RouterLink>
                {/* Hidden on phones: the hero's paste field and the closing CTA both lead to register. */}
                <RouterLink
                  to="/register"
                  className={cn(
                    buttonStyles({ variant: "secondary" }),
                    "hidden whitespace-nowrap sm:inline-flex",
                  )}
                >
                  Create account
                </RouterLink>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero: a 7/5 split. The paste field is the focal point; the panel shows what you get. */}
      <Sheet tone="canvas" first className="pt-10 md:pt-16" aria-labelledby="hero-title">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="lg:col-span-7">
            <h1 id="hero-title" className="text-display">
              Long links. <span className="text-accent-text">Short</span> trips.
            </h1>
            <p className="mt-6 max-w-measure text-body-lg text-pretty text-muted">
              Paste a long link and get one you can say out loud, share anywhere, and retire when you're done.
            </p>
            <PasteLinkForm className="mt-10" signedIn={signedIn} onShorten={onShorten} />
          </div>

          <ColorPanel tone="violet" className="lg:col-span-5">
            <p className="text-micro uppercase">Example</p>
            <LinkTicket link={example} floating className="mt-4" />
            <p className="mt-6 text-body text-pretty">
              One paste in, one short link out. The copy button works; try it.
            </p>
          </ColorPanel>
        </div>
      </Sheet>

      <Sheet tone="sunken" aria-labelledby="how-title">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <h2 id="how-title" className="text-h2">
              How it works
            </h2>
            <p className="mt-4 text-body text-muted">Three steps. Nothing to set up.</p>
          </div>
          <ol className="divide-y divide-ink/10 lg:col-span-8">
            <Step number="01" title="Paste a long link">
              Any http or https address, up to 2048 characters.
            </Step>
            <Step number="02" title="Get a short code">
              Six letters and digits, like <span className="font-mono text-ink">aZ3k9Q</span>, set in a
              typeface where l, I and 1 never look alike.
            </Step>
            <Step number="03" title="Share it, then retire it">
              Copy it anywhere. When you're done, deactivate it and the short link stops working.
            </Step>
          </ol>
        </div>
      </Sheet>

      <Sheet tone="canvas" aria-labelledby="safety-title">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="lg:col-span-6">
            <h2 id="safety-title" className="text-h2">
              Every short link opens a{" "}
              <span className="rounded-tick bg-highlight-marker px-1.5 text-ink-fixed">real</span> web page.
            </h2>
            <p className="mt-6 max-w-measure text-body text-pretty text-muted">
              We check each link before it's saved. Only http and https addresses with a real website are
              accepted, so a short link can't run code in your browser or carry a password inside it.
            </p>
          </div>
          <SafetyCheck className="lg:col-span-6" />
        </div>
      </Sheet>

      <Sheet tone="sunken" aria-labelledby="cta-title">
        <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="cta-title" className="max-w-2xl text-h1">
            Your next short link is one paste away.
          </h2>
          <RouterLink to={signedIn ? "/app" : "/register"} className={buttonStyles({ variant: "primary" })}>
            {signedIn ? "Go to your links" : "Create an account"}
          </RouterLink>
        </div>
      </Sheet>

      <SiteFooter />
    </>
  );
}

function Step({ number, title, children }: { number: string; title: string; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[3rem_1fr] gap-4 py-8 first:pt-0 last:pb-0 sm:gap-6">
      {/* Violet text on sunken uses on-selected (accent-text fails contrast there). */}
      <span aria-hidden className="font-mono text-code-lg text-on-selected">
        {number}
      </span>
      <div>
        <h3 className="text-h3">{title}</h3>
        <p className="mt-2 max-w-measure text-body text-muted">{children}</p>
      </div>
    </li>
  );
}

const SAMPLES = [
  "https://example.com/spring-sale",
  "javascript:alert(document.cookie)",
  "data:text/html,<script>…</script>",
  "https://user:secret@example.com",
];

/** Not a picture of the rule: the real rule (the same one the form uses) run on four samples. */
function SafetyCheck({ className }: { className?: string }) {
  return (
    <ul
      aria-label="How four sample links are checked"
      className={cn("divide-y divide-stroke rounded-card border border-stroke bg-surface", className)}
    >
      {SAMPLES.map((sample) => {
        const accepted = checkLongUrl(sample).ok;
        return (
          <li key={sample} className="flex items-center justify-between gap-4 px-5 py-4">
            <span className="min-w-0 truncate font-mono text-code text-ink" title={sample}>
              {sample}
            </span>
            <StatusChip tone={accepted ? "active" : "danger"}>{accepted ? "Accepted" : "Refused"}</StatusChip>
          </li>
        );
      })}
    </ul>
  );
}
