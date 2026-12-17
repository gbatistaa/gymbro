"use client";

import { useAsyncAction } from "@/lib/use-async-action";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { userSummarySchema, type UserSummary } from "@/contracts/auth";
import { profileFormSchema, type ProfileFormInput } from "@/contracts/user";
import { apiFieldMessages } from "@/lib/api-error-text";
import { request } from "@/lib/http";
import { notifyApiError, notifyValidation } from "@/lib/notify";
import styles from "./profile.module.css";

const FORM_ID = "edit-profile-form";

type ProfileField = keyof ProfileFormInput;
type FieldErrors = Partial<Record<ProfileField, string>>;

const PROFILE_FIELDS: readonly ProfileField[] = ["name", "email"];

function isProfileField(value: PropertyKey | undefined): value is ProfileField {
  return PROFILE_FIELDS.some((field) => field === value);
}

/** Cada campo recebe a mensagem exata que o backend enviou para ele. */
function serverFieldErrors(failure: unknown): FieldErrors {
  const result: FieldErrors = {};
  for (const { field, message } of apiFieldMessages(failure)) {
    if (isProfileField(field)) result[field] ??= message;
  }
  return result;
}

type EditProfileDialogProps = {
  user: UserSummary;
  onSaved: (user: UserSummary) => void;
  onClose: () => void;
};

export function EditProfileDialog({ user, onSaved, onClose }: EditProfileDialogProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const { state, isBusy, run } = useAsyncAction();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) return;

    // o fuso é lógica interna: segue o valor atual do usuário, sem campo na tela
    const parsed = profileFormSchema.safeParse({ name, email, timezone: user.timezone });
    if (!parsed.success) {
      const localErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (isProfileField(field) && localErrors[field] === undefined) {
          localErrors[field] = issue.message;
        }
      }
      setFieldErrors(localErrors);
      notifyValidation(parsed.error);
      return;
    }

    setFieldErrors({});
    void run(
      () =>
        request({ method: "PUT", url: "/api/users/me", data: parsed.data }, userSummarySchema),
      {
        onSuccess: onSaved,
        onError: (failure) => {
          setFieldErrors(serverFieldErrors(failure));
          notifyApiError(failure);
        },
      },
    );
  }

  return (
    <Modal
      title="Editar informações"
      description="Atualize seu nome e e-mail."
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isBusy}>
            Cancelar
          </Button>
          <Button type="submit" form={FORM_ID} action={{ state, pendingLabel: "Salvando", successLabel: "Salvo" }}>
            Salvar alterações
          </Button>
        </>
      }
    >
      <form id={FORM_ID} className={styles.form} onSubmit={handleSubmit} noValidate>
        <Field
          id="profile-name"
          label="Nome completo"
          autoComplete="name"
          autoFocus
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={fieldErrors.name}
        />

        <Field
          id="profile-email"
          label="E-mail"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={fieldErrors.email}
        />
      </form>
    </Modal>
  );
}
