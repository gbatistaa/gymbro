"use client";

import { useAsyncAction } from "@/lib/use-async-action";
import { useSetAtom } from "jotai";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { signUpSchema, type SignUpInput } from "@/contracts/auth";
import { notifyApiError, notifyValidation } from "@/lib/notify";
import { sessionAtom } from "@/stores/session";
import { register } from "./api";
import styles from "./components/auth.module.css";
import { AuthField } from "./components/auth-field";
import { AuthHeader } from "./components/auth-header";
import { AuthSubmit } from "./components/auth-submit";
import { AuthSwitch } from "./components/auth-switch";
import { GoogleSignIn } from "./google/google-sign-in";
import { toFieldErrors, toServerFieldErrors, type FieldErrors } from "./errors";
import { safeNextPath } from "./next-path";

type SignUpFormProps = {
  next?: string;
};

export function SignUpForm({ next }: SignUpFormProps) {
  const router = useRouter();
  const setSession = useSetAtom(sessionAtom);
  const destination = safeNextPath(next);
  const [values, setValues] = useState<SignUpInput>({
    name: "",
    username: "",
    email: "",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const { state, isBusy, run } = useAsyncAction({ keepSuccess: true });

  const signInHref =
    destination !== "/"
      ? `/signin?next=${encodeURIComponent(destination)}`
      : "/signin";

  function setField(field: keyof SignUpInput, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) =>
      current[field] ? { ...current, [field]: undefined } : current,
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) return;

    const parsed = signUpSchema.safeParse(values);
    if (!parsed.success) {
      setFieldErrors(toFieldErrors(parsed.error));
      notifyValidation(parsed.error);
      return;
    }

    setFieldErrors({});
    void run(() => register(parsed.data), {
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
        title="Comece seu caderno"
        description="Um cadastro curto para registrar o treino de hoje."
      />

      <GoogleSignIn mode="signup" destination={destination} />

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <AuthField
          id="signup-name"
          name="name"
          label="Nome"
          autoComplete="name"
          value={values.name}
          error={fieldErrors.name}
          onChange={(value) => setField("name", value)}
        />

        <AuthField
          id="signup-username"
          name="username"
          label="Usuário"
          autoComplete="username"
          hint="3 a 30 caracteres: letras, números, ponto ou sublinhado"
          value={values.username}
          error={fieldErrors.username}
          onChange={(value) => setField("username", value)}
        />

        <AuthField
          id="signup-email"
          name="email"
          label="E-mail"
          type="email"
          autoComplete="email"
          value={values.email}
          error={fieldErrors.email}
          onChange={(value) => setField("email", value)}
        />

        <AuthField
          id="signup-password"
          name="password"
          label="Senha"
          type="password"
          autoComplete="new-password"
          hint="Mínimo 8 caracteres"
          value={values.password}
          error={fieldErrors.password}
          onChange={(value) => setField("password", value)}
        />

        <AuthSubmit
          state={state}
          idleLabel="Criar conta"
          pendingLabel="Criando conta"
          successLabel="Conta criada"
        />
      </form>

      <AuthSwitch
        prompt="Já possui conta?"
        href={signInHref}
        label="Entrar"
      />
    </>
  );
}
