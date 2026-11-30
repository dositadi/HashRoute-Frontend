import { createContext, type ReactNode, use } from "react";
import type { LinksUseCases } from "../application/use-cases";

const LinksContext = createContext<LinksUseCases | null>(null);

/** The composition root hands the wired-up use cases to the UI here. Screens never build them. */
export function LinksProvider({ links, children }: { links: LinksUseCases; children: ReactNode }) {
  return <LinksContext value={links}>{children}</LinksContext>;
}

export function useLinks(): LinksUseCases {
  const links = use(LinksContext);
  if (!links) throw new Error("useLinks() must be used inside <LinksProvider>.");
  return links;
}
