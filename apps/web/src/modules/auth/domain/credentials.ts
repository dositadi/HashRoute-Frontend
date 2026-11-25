import { z } from "zod";

/*
 * Registration and sign-in rules. They mirror the backend exactly (HashRoute
 * crates/hashroute/src/internal/auth/handler/models.rs). The server stays the authority:
 * its validation details are still shown on the matching field.
 */

export const NAME_MIN = 3;
export const NAME_MAX = 20;

/** Counts characters the way Rust's `str::chars().count()` does, not UTF-16 units. */
const charCount = (value: string) => [...value].length;

export type PasswordRule = { id: string; label: string; test: (password: string) => boolean };

export const passwordRules: readonly PasswordRule[] = [
  { id: "length", label: "At least 8 characters", test: (p) => charCount(p) >= 8 },
  { id: "lowercase", label: "A lowercase letter", test: (p) => /\p{Ll}/u.test(p) },
  { id: "uppercase", label: "A capital letter A–Z", test: (p) => /[A-Z]/.test(p) },
  { id: "symbol", label: "One of $  #  &", test: (p) => /[$#&]/.test(p) },
];

export const meetsPasswordPolicy = (password: string) => passwordRules.every((rule) => rule.test(password));

const email = z.string().trim().min(1, "Enter your email.").pipe(z.email("That doesn't look like an email."));

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
  remember: z.boolean(),
});

export const registrationSchema = z.object({
  name: z
    .string()
    .trim()
    .refine((n) => charCount(n) >= NAME_MIN && charCount(n) <= NAME_MAX, "Use 3 to 20 characters."),
  email,
  password: z.string().refine(meetsPasswordPolicy, "Your password doesn't meet every rule yet."),
});

export type SignInInput = z.output<typeof signInSchema>;
export type Credentials = Omit<SignInInput, "remember">;
export type Registration = z.output<typeof registrationSchema>;
export type AuthField = "name" | "email" | "password";
