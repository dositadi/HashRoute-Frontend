import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/shared/ui/primitives/Button";
import { Field } from "@/shared/ui/primitives/Field";
import { Notice } from "@/shared/ui/primitives/Notice";
import { PasswordField } from "@/shared/ui/primitives/PasswordField";
import { registrationSchema } from "../domain/credentials";
import { AuthLayout } from "./AuthLayout";
import { applyAuthError } from "./form-errors";
import { PasswordChecklist } from "./PasswordChecklist";
import { useRegister } from "./queries";

type RegisterScreenProps = {
  onRegistered: () => void;
  /** Link to the sign-in page; the route builds it so it can carry `?next`. */
  signInLink: ReactNode;
};

export function RegisterScreen({ onRegistered, signInLink }: RegisterScreenProps) {
  const createAccount = useRegister();
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registrationSchema),
    defaultValues: { name: "", email: "", password: "" },
  });
  const password = useWatch({ control, name: "password" });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await createAccount.mutateAsync(values);
      onRegistered();
    } catch (error) {
      applyAuthError(error, setError, ["name", "email", "password"]);
    }
  });

  const formError = errors.root?.server;

  return (
    <AuthLayout
      pageTitle="Create an account"
      title="Create your account"
      lead="Shorten links you can say out loud, and keep them in one place."
      footer={<p>Already have an account? {signInLink}</p>}
    >
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
        {formError ? (
          <Notice tone="danger" meta={formError.type === "server" ? undefined : `Code: ${formError.type}`}>
            {formError.message}
          </Notice>
        ) : null}

        <Field
          label="Name"
          autoComplete="name"
          help={<p className="text-small text-muted">3 to 20 characters.</p>}
          error={errors.name?.message}
          {...register("name")}
        />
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
          autoComplete="new-password"
          help={<PasswordChecklist password={password} />}
          error={errors.password?.message}
          {...register("password")}
        />

        <Button type="submit" block pending={isSubmitting} pendingLabel="Creating account…">
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
}
