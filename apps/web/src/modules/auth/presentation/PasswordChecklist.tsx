import { CheckCircleIcon, CircleIcon } from "@phosphor-icons/react";
import { cn } from "@/shared/lib/cn";
import { passwordRules } from "../domain/credentials";

/** The password rules as a live checklist instead of an error wall (Web Frontend Rules §3.3). */
export function PasswordChecklist({ password }: { password: string }) {
  return (
    <ul className="grid gap-1.5 text-small sm:grid-cols-2" aria-label="Password rules">
      {passwordRules.map((rule) => {
        const met = rule.test(password);
        return (
          <li key={rule.id} className={cn("flex items-center gap-2", met ? "text-ink" : "text-muted")}>
            {met ? (
              <CheckCircleIcon aria-hidden weight="fill" className="size-4 shrink-0 text-active-fg" />
            ) : (
              <CircleIcon aria-hidden className="size-4 shrink-0" />
            )}
            <span>{rule.label}</span>
            <span className="sr-only">{met ? "(done)" : "(not yet)"}</span>
          </li>
        );
      })}
    </ul>
  );
}
