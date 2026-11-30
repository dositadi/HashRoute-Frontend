import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useId, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui/primitives/Button";
import { inputStyles } from "@/shared/ui/primitives/Field";
import { Notice } from "@/shared/ui/primitives/Notice";
import { isLinkError, linkErrorCode } from "../domain/errors";
import type { Link } from "../domain/link";
import { checkLongUrl, longUrlSchema } from "../domain/long-url";
import { Favicon } from "./LinkTicket";
import { linkErrorMessage } from "./link-error-copy";
import { useCreateLink } from "./queries";

const schema = z.object({ url: longUrlSchema });

type CreateLinkBarProps = {
  /** A URL pasted on the landing page before signing in: prefilled and focused, not sent on its own. */
  initialUrl?: string | undefined;
  onCreated?: ((link: Link) => void) | undefined;
  className?: string;
};

/** The dashboard's focal point: a big input and the page's one primary button. */
export function CreateLinkBar({ initialUrl, onCreated, className }: CreateLinkBarProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const create = useCreateLink();
  const [announcement, setAnnouncement] = useState("");
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { url: initialUrl ?? "" } });

  // Carried over from the landing page: put the cursor there so Enter is all that's left to do.
  useEffect(() => {
    if (initialUrl) setFocus("url");
  }, [initialUrl, setFocus]);

  // Paste detection: as soon as the field holds a link the rule accepts, say where it goes.
  const typed = useWatch({ control, name: "url" });
  const checked = checkLongUrl(typed);
  const destination = checked.ok ? new URL(checked.value).hostname : null;

  const onSubmit = handleSubmit(async ({ url }) => {
    setAnnouncement("");
    try {
      const link = await create.mutateAsync(url);
      reset({ url: "" });
      setAnnouncement(`Created ${link.shortCode}. It's at the top of your links.`);
      onCreated?.(link);
    } catch (error) {
      if (isLinkError(error) && error.kind === "invalid_url") {
        setError("url", { message: error.message }, { shouldFocus: true });
      } else if (isLinkError(error)) {
        setError("root.server", { type: linkErrorCode(error), message: linkErrorMessage(error) });
      } else {
        setError("root.server", { type: "unknown", message: "Something went wrong. Try again." });
      }
    }
  });

  const fieldError = errors.url?.message;
  const formError = errors.root?.server;

  return (
    <form noValidate onSubmit={onSubmit} className={cn("flex flex-col gap-3", className)}>
      {formError ? (
        <Notice tone="danger" meta={`Code: ${formError.type}`}>
          {formError.message}
        </Notice>
      ) : null}

      <label htmlFor={id} className="text-label text-ink">
        Paste a long link
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id={id}
          type="url"
          inputMode="url"
          autoComplete="url"
          spellCheck={false}
          placeholder="https://"
          aria-invalid={fieldError ? true : undefined}
          aria-describedby={[fieldError ? errorId : null, hintId].filter(Boolean).join(" ")}
          className={cn(inputStyles({ invalid: Boolean(fieldError) }), "h-14 text-body-lg sm:flex-1")}
          {...register("url")}
        />
        <Button
          type="submit"
          className="h-14 shrink-0 px-6"
          pending={isSubmitting}
          pendingLabel="Shortening…"
        >
          Shorten link
        </Button>
      </div>

      {fieldError ? (
        <p
          id={errorId}
          className="animate-fade-in rounded-control bg-danger-bg px-3 py-2 text-small text-danger-fg"
        >
          {fieldError}
        </p>
      ) : null}
      <p id={hintId} className="flex min-h-6 items-center gap-2 text-small text-muted">
        {destination ? (
          <>
            <Favicon url={`https://${destination}`} />
            <span className="min-w-0 truncate">
              Goes to <span className="text-ink">{destination}</span>
            </span>
          </>
        ) : (
          "Any http or https link, up to 2048 characters."
        )}
      </p>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </form>
  );
}
