import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/shared/ui/primitives/Button";
import { Checkbox } from "@/shared/ui/primitives/Checkbox";
import { Field } from "@/shared/ui/primitives/Field";
import { Notice } from "@/shared/ui/primitives/Notice";
import { PasswordField } from "@/shared/ui/primitives/PasswordField";
import { signInSchema } from "../domain/credentials";
import { AuthLayout } from "./AuthLayout";
import { applyAuthError } from "./form-errors";
import { useSignIn } from "./queries";

type SignInScreenProps = {
  onSignedIn: () => void;
  /** Arrived here because the session ended (`?reason=expired`). */
  sessionEnded?: boolean;
  /** Link to the register page; the route builds it so it can carry `?next`. */
  registerLink: ReactNode;
};

export function SignInScreen({ onSignedIn, sessionEnded = false, registerLink }: SignInScreenProps) {
  const signIn = useSignIn();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "", remember: false },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await signIn.mutateAsync(values);
      onSignedIn();
    } catch (error) {
      applyAuthError(error, setError, ["email", "password"]);
    }
  });

  const formError = errors.root?.server;

  return (
    <AuthLayout
      pageTitle="Sign in"
      title="Sign in"
      lead="Welcome back. Your links are where you left them."
      footer={<p>New to HashRoute? {registerLink}</p>}
    >
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
        {formError ? (
          <Notice tone="danger" meta={formError.type === "server" ? undefined : `Code: ${formError.type}`}>
            {formError.message}
          </Notice>
        ) : sessionEnded ? (
          <Notice tone="attention">Your session ended. Sign in again.</Notice>
        ) : null}

        <Field
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          spellCheck={false}
          error={errors.email?.message}
          {...register("email")}
        />
        <PasswordField
          label="Password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <Checkbox label="Keep me signed in on this device" {...register("remember")} />

        <Button type="submit" block pending={isSubmitting} pendingLabel="Signing in…">
          Sign in
        </Button>
      </form>
    </AuthLayout>
  );
}
