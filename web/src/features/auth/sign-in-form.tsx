"use client";

import { useAsyncAction } from "@/lib/use-async-action";
import { useSetAtom } from "jotai";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { loginSchema, type LoginInput } from "@/contracts/auth";
import { notifyApiError, notifyValidation } from "@/lib/notify";
import { sessionAtom } from "@/stores/session";
import { login } from "./api";
import styles from "./components/auth.module.css";
import { AuthField } from "./components/auth-field";
import { AuthHeader } from "./components/auth-header";
import { AuthSubmit } from "./components/auth-submit";
import { AuthSwitch } from "./components/auth-switch";
import { GoogleSignIn } from "./google/google-sign-in";
import { toFieldErrors, toServerFieldErrors, type FieldErrors } from "./errors";
import { safeNextPath } from "./next-path";

type SignInFormProps = {
  next?: string;
};

export function SignInForm({ next }: SignInFormProps) {
  const router = useRouter();
  const setSession = useSetAtom(sessionAtom);
  const destination = safeNextPath(next);
  const [values, setValues] = useState<LoginInput>({
    identifier: "",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const { state, isBusy, run } = useAsyncAction({ keepSuccess: true });

  const signUpHref =
    destination !== "/"
      ? `/signup?next=${encodeURIComponent(destination)}`
      : "/signup";

  function setField(field: keyof LoginInput, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) =>
      current[field] ? { ...current, [field]: undefined } : current,
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) return;

    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
      setFieldErrors(toFieldErrors(parsed.error));
      notifyValidation(parsed.error);
      return;
    }

    setFieldErrors({});
    void run(() => login(parsed.data), {
      onSuccess: (user) => {
        setSession({ user });
        router.replace(destination);
      },
      onError: (error) => {
        setFieldErrors(toServerFieldErrors(error));
        notifyApiError(error);
      },
    });
  }

  return (
    <>
      <AuthHeader
        title="Entrar no Gymbro"
        description="Volte ao seu caderno e registre o treino de hoje."
      />

      <GoogleSignIn mode="signin" destination={destination} />

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <AuthField
          id="signin-identifier"
          name="identifier"
          label="E-mail ou usuário"
          autoComplete="username"
          value={values.identifier}
          error={fieldErrors.identifier}
          onChange={(value) => setField("identifier", value)}
        />

        <AuthField
          id="signin-password"
          name="password"
          label="Senha"
          type="password"
          autoComplete="current-password"
          value={values.password}
          error={fieldErrors.password}
          onChange={(value) => setField("password", value)}
        />

        <AuthSubmit
          state={state}
          idleLabel="Entrar"
          pendingLabel="Entrando"
          successLabel="Tudo certo"
        />
      </form>

      <AuthSwitch
        prompt="Ainda não possui conta?"
        href={signUpHref}
        label="Criar conta"
      />
    </>
  );
}
