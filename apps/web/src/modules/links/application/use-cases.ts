import { err, type Result } from "@/shared/kernel/result";
import type { LinkError } from "../domain/errors";
import type { Link } from "../domain/link";
import { checkLongUrl, longUrlMessages } from "../domain/long-url";
import type { LinkRepository } from "./ports";

export type LinksDeps = { repository: LinkRepository };

export function createLinksUseCases({ repository }: LinksDeps) {
  /** Checks the URL with the same rule as the backend before spending a request on it. */
  async function shortenLink(rawUrl: string): Promise<Result<Link, LinkError>> {
    const checked = checkLongUrl(rawUrl);
    if (!checked.ok) return err({ kind: "invalid_url", message: longUrlMessages[checked.error] });
    return repository.create(checked.value);
  }

  return {
    shortenLink,
    listLinks: (): Promise<Result<Link[], LinkError>> => repository.list(),
    getLink: (id: string): Promise<Result<Link, LinkError>> => repository.get(id),
    deactivateLink: (id: string): Promise<Result<void, LinkError>> => repository.deactivate(id),
  };
}

export type LinksUseCases = ReturnType<typeof createLinksUseCases>;
