// Public surface of the links module. Code outside the module imports from "@/modules/links" only.
export type { Link, LinkStatus } from "./domain/link";
export { checkLongUrl, type LongUrlProblem, longUrlMessages, longUrlSchema } from "./domain/long-url";
export { LinkTicket } from "./presentation/LinkTicket";
