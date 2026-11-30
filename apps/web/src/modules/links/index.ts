// Public surface of the links module. Code outside the module imports from "@/modules/links" only.

// Wiring (composition root only)
export { createLinksUseCases, type LinksUseCases } from "./application/use-cases";
// Domain
export { isLinkError, type LinkError, linkErrorCode } from "./domain/errors";
export type { Link, LinkOrder, LinkStatus } from "./domain/link";
export { checkLongUrl, type LongUrlProblem, longUrlMessages, longUrlSchema } from "./domain/long-url";
export { createHttpLinkRepository } from "./infrastructure/http-link-repository";

// UI
export { AllLinksPending, AllLinksScreen } from "./presentation/AllLinksScreen";
export { DashboardPending, DashboardScreen } from "./presentation/DashboardScreen";
export { LinkDetailPending, LinkDetailScreen, LinkNotFound } from "./presentation/LinkDetailScreen";
export { LinkTicket } from "./presentation/LinkTicket";
export { LinksProvider, useLinks } from "./presentation/links-context";
export { linkKeys, linkQueryOptions, linksQueryOptions } from "./presentation/queries";
