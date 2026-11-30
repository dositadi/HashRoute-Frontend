import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link as RouterLink } from "@tanstack/react-router";
import { useId } from "react";
import { cn } from "@/shared/lib/cn";
import { ColorPanel } from "@/shared/ui/patterns/ColorPanel";
import { Sheet } from "@/shared/ui/patterns/Sheet";
import { SiteFooter } from "@/shared/ui/patterns/SiteFooter";
import { buttonStyles } from "@/shared/ui/primitives/Button";
import { inputStyles } from "@/shared/ui/primitives/Field";
import { Segmented } from "@/shared/ui/primitives/Segmented";
import { type LinkOrder, matchesFilter, sortLinks } from "../domain/link";
import { LinkList, LinkListPlaceholder } from "./LinkList";
import { useLinks } from "./links-context";
import { linksQueryOptions } from "./queries";

const ORDERS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
] as const satisfies readonly { value: LinkOrder; label: string }[];

type AllLinksScreenProps = {
  /** Both live in the URL (?sort=, ?q=), so a view can be bookmarked and Back works. */
  order: LinkOrder;
  filter: string;
  onOrderChange: (order: LinkOrder) => void;
  onFilterChange: (filter: string) => void;
};

/** `/app/links`: every saved link, sortable and filterable. */
export function AllLinksScreen({ order, filter, onOrderChange, onFilterChange }: AllLinksScreenProps) {
  const links = useLinks();
  const filterId = useId();
  const { data: all } = useSuspenseQuery(linksQueryOptions(links));
  const shown = sortLinks(
    all.filter((link) => matchesFilter(link, filter)),
    order,
  );
  const filtering = filter.trim() !== "";

  return (
    <>
      <title>All links · HashRoute</title>

      <Sheet tone="canvas" first className="pt-8 md:pt-14" aria-labelledby="all-title">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          {/* The controls stay in view while the list scrolls on wide screens. */}
          <div className="lg:sticky lg:top-8 lg:col-span-4 lg:self-start">
            <h1 id="all-title" className="text-h1">
              All links
            </h1>
            <p className="mt-4 text-body text-muted" aria-live="polite">
              {countLine(all.length, shown.length, filtering)}
            </p>

            {all.length > 0 ? (
              <div className="mt-8 flex flex-col gap-6">
                <div className="flex flex-col gap-3">
                  <label htmlFor={filterId} className="text-label text-ink">
                    Filter by code or address
                  </label>
                  <div className="relative">
                    <MagnifyingGlassIcon
                      aria-hidden
                      className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted"
                    />
                    <input
                      id={filterId}
                      type="search"
                      value={filter}
                      onChange={(event) => onFilterChange(event.target.value)}
                      spellCheck={false}
                      autoComplete="off"
                      placeholder="aZ3k9Q or example.com"
                      className={cn(inputStyles({ trailing: filtering }), "pl-12")}
                    />
                    {filtering ? (
                      <div className="absolute inset-y-0 right-1 flex items-center">
                        <button
                          type="button"
                          onClick={() => onFilterChange("")}
                          aria-label="Clear filter"
                          className="inline-flex size-11 items-center justify-center rounded-control text-ink-2 transition-colors duration-100 ease-hr hover:bg-sunken"
                        >
                          <XIcon aria-hidden className="size-5" />
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
                <Segmented
                  label="Sort links"
                  options={ORDERS}
                  value={order}
                  onChange={onOrderChange}
                  className="self-start"
                />
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-8">
            <LinkList
              links={shown}
              label="Your links"
              empty={
                all.length === 0 ? (
                  <NoLinks />
                ) : (
                  <NoMatches filter={filter} onClear={() => onFilterChange("")} />
                )
              }
            />
          </div>
        </div>
      </Sheet>

      <SiteFooter />
    </>
  );
}

function countLine(total: number, shown: number, filtering: boolean): string {
  if (total === 0) return "No active links yet.";
  const noun = total === 1 ? "active link" : "active links";
  return filtering ? `${shown} of ${total} ${noun} match.` : `${total} ${noun}.`;
}

function NoLinks() {
  return (
    <ColorPanel tone="violet">
      <h2 className="text-h2">Your list is empty</h2>
      <p className="mt-4 max-w-measure text-body-lg text-pretty">
        Links you make show up here, newest first. Deactivated links leave the list for good.
      </p>
      {/* On violet, a white-outlined control reads as the action without fighting the panel. */}
      <RouterLink
        to="/app"
        className={cn(
          buttonStyles({ variant: "secondary" }),
          "mt-8 border-on-primary text-on-primary hover:bg-on-primary/10",
        )}
      >
        Shorten your first link
      </RouterLink>
    </ColorPanel>
  );
}

function NoMatches({ filter, onClear }: { filter: string; onClear: () => void }) {
  return (
    <div className="rounded-card border border-stroke bg-surface p-6 sm:p-8">
      <h2 className="text-h3">Nothing matches “{filter.trim()}”</h2>
      <p className="mt-2 text-body text-muted">
        Short codes are case-sensitive: <span className="font-mono text-ink">aZ3</span> and{" "}
        <span className="font-mono text-ink">az3</span> are different links.
      </p>
      <button type="button" onClick={onClear} className={cn(buttonStyles({ variant: "secondary" }), "mt-6")}>
        Show all links
      </button>
    </div>
  );
}

export function AllLinksPending() {
  return (
    <Sheet tone="canvas" first className="pt-8 md:pt-14">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <div className="h-10 w-40 rounded-tick bg-sunken" />
          <div className="mt-4 h-5 w-28 rounded-tick bg-sunken" />
        </div>
        <LinkListPlaceholder className="lg:col-span-8" />
      </div>
    </Sheet>
  );
}
