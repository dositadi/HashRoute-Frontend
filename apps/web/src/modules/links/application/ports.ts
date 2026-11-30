import type { Result } from "@/shared/kernel/result";
import type { LinkError } from "../domain/errors";
import type { Link } from "../domain/link";

/** What the links use cases need from the outside world. Infrastructure provides the implementation. */
export interface LinkRepository {
  /** `url` is already checked and normalized by the domain rule. */
  create(url: string): Promise<Result<Link, LinkError>>;
  /** Unexpired links only, newest first (the API's order). */
  list(): Promise<Result<Link[], LinkError>>;
  get(id: string): Promise<Result<Link, LinkError>>;
  /** Permanent: the API has no undo and no longer returns the link afterwards. */
  deactivate(id: string): Promise<Result<void, LinkError>>;
}
