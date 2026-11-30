import type { LinkError } from "../domain/errors";

/** What to tell people when a links action fails. Says what happened and what to do (§6.6). */
export function linkErrorMessage(error: LinkError): string {
  switch (error.kind) {
    case "invalid_url":
      return error.message;
    case "not_found":
      return "That link isn't in your list any more. It may have been deactivated.";
    case "session_expired":
      return "Your session ended. Sign in again.";
    case "unavailable":
      return "We couldn't reach HashRoute. Check your connection and try again.";
    case "unexpected":
      return "Something went wrong on our side. Try again in a moment.";
  }
}
