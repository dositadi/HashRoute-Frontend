import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { longUrlSchema } from "@/modules/links";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui/primitives/Button";
import { inputStyles } from "@/shared/ui/primitives/Field";

const schema = z.object({ url: longUrlSchema });

type PasteLinkFormProps = {
  signedIn: boolean;
  /** Receives the checked, normalized URL. */
  onShorten: (url: string) => void;
  className?: string;
};

/** The hero's paste field: a big input and the page's one primary button, side by side. */
export function PasteLinkForm({ signedIn, onShorten, className }: PasteLinkFormProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { url: "" } });
  const error = errors.url?.message;

  return (
    <form
      noValidate
      onSubmit={handleSubmit(({ url }) => onShorten(url))}
      className={cn("max-w-xl", className)}
    >
      <label htmlFor={id} className="text-label text-ink">
        Paste a long link
      </label>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <input
          id={id}
          type="url"
          inputMode="url"
          autoComplete="url"
          spellCheck={false}
          placeholder="https://"
          aria-invalid={error ? true : undefined}
          aria-describedby={[error ? errorId : null, hintId].filter(Boolean).join(" ")}
          className={cn(inputStyles({ invalid: Boolean(error) }), "sm:flex-1")}
          {...register("url")}
        />
        <Button type="submit" className="h-12 shrink-0">
          Shorten link
        </Button>
      </div>
      {error ? (
        <p
          id={errorId}
          className="mt-3 animate-fade-in rounded-control bg-danger-bg px-3 py-2 text-small text-danger-fg"
        >
          {error}
        </p>
      ) : null}
      <p id={hintId} className="mt-3 text-small text-muted">
        {signedIn
          ? "It goes straight to your links."
          : "You'll create an account first. Your link comes with you."}
      </p>
    </form>
  );
}
