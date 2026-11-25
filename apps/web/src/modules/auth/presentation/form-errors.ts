import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { AuthField } from "../domain/credentials";
import { type AuthError, isAuthError } from "../domain/errors";

type FormErrors = {
  fields: Partial<Record<AuthField, string>>;
  form?: { message: string; code?: string };
};

/** How each failure is said to a person. Never reveals whether the email or the password was wrong. */
export function describeAuthError(error: AuthError): FormErrors {
  switch (error.kind) {
    case "invalid_credentials":
      return { fields: {}, form: { message: "Email or password is wrong." } };
    case "email_taken":
      return { fields: { email: "That email already has an account. Sign in instead." } };
    case "validation":
      return Object.keys(error.fields).length > 0
        ? { fields: error.fields }
        : { fields: {}, form: { message: "Some details aren't valid. Check them and try again." } };
    case "session_expired":
      return { fields: {}, form: { message: "Your session ended. Sign in again." } };
    case "unavailable":
      return {
        fields: {},
        form: {
          message: "Can't reach HashRoute right now. Check your connection and try again.",
          code: error.code,
        },
      };
    case "unexpected":
      return {
        fields: {},
        form: { message: "Something went wrong on our side. Try again in a moment.", code: error.code },
      };
  }
}

/** Puts server errors where they belong: on the field, or one message above the form (`root.server`). */
export function applyAuthError<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  formFields: readonly (AuthField & Path<T>)[],
): void {
  const authError: AuthError = isAuthError(error)
    ? error
    : { kind: "unexpected", code: "unknown", message: String(error) };
  const { fields, form } = describeAuthError(authError);

  const unplaced: string[] = [];
  let focused = false;
  for (const [name, message] of Object.entries(fields)) {
    const field = formFields.find((f) => f === name);
    if (field) {
      setError(field, { type: "server", message }, { shouldFocus: !focused });
      focused = true;
    } else {
      unplaced.push(message);
    }
  }

  const formMessage = form?.message ?? unplaced[0];
  if (formMessage) {
    setError("root.server" as Path<T>, { type: form?.code ?? "server", message: formMessage });
  }
}
