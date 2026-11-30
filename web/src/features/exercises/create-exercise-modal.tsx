"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { exerciseFormSchema, exerciseSchema, type Exercise } from "@/contracts/exercise";
import { request } from "@/lib/http";
import { notifyApiError, notifyValidation } from "@/lib/notify";
import { MusclePicker } from "./muscle-picker";
import styles from "./exercises.module.css";

const FORM_ID = "create-exercise-form";

type ExerciseField = "name" | "primaryMuscle" | "secondaryMuscle" | "description";
type ExerciseFieldErrors = Partial<Record<ExerciseField, string>>;

const FIELDS: readonly ExerciseField[] = ["name", "primaryMuscle", "secondaryMuscle", "description"];

function isExerciseField(value: unknown): value is ExerciseField {
  return FIELDS.some((field) => field === value);
}

type CreateExerciseModalProps = {
  onCreated: (exercise: Exercise) => void;
  onClose: () => void;
};

/** Cria um exercício na biblioteca do usuário. */
export function CreateExerciseModal({ onCreated, onClose }: CreateExerciseModalProps) {
  const [name, setName] = useState("");
  const [primaryMuscle, setPrimaryMuscle] = useState<string | null>(null);
  const [secondaryMuscle, setSecondaryMuscle] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<ExerciseFieldErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  function clearError(field: ExerciseField) {
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  }

  function choosePrimary(muscle: string | null) {
    setPrimaryMuscle(muscle);
    if (muscle !== null && muscle === secondaryMuscle) setSecondaryMuscle(null);
    clearError("primaryMuscle");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const parsed = exerciseFormSchema.safeParse({
      name,
      primaryMuscle: primaryMuscle ?? "",
      secondaryMuscle,
      description,
    });

    if (!parsed.success) {
      const nextErrors: ExerciseFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (isExerciseField(field) && !nextErrors[field]) nextErrors[field] = issue.message;
      }
      setErrors(nextErrors);
      notifyValidation(parsed.error);
      return;
    }

    setErrors({});
    setIsSaving(true);

    try {
      const created = await request(
        {
          method: "POST",
          url: "/api/exercises",
          data: {
            name: parsed.data.name,
            primaryMuscle: parsed.data.primaryMuscle,
            secondaryMuscle: parsed.data.secondaryMuscle,
            description: parsed.data.description || null,
          },
        },
        exerciseSchema,
      );
      onCreated(created);
    } catch (failure) {
      notifyApiError(failure);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal
      title="Novo exercício"
      description="O exercício entra na sua biblioteca e pode ser usado em qualquer ficha."
      size="large"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            Cancelar
          </Button>
          <Button type="submit" form={FORM_ID} isLoading={isSaving}>
            Criar exercício
          </Button>
        </>
      }
    >
      <form id={FORM_ID} className={styles.formStack} onSubmit={handleSubmit} noValidate>
        <Field
          id="exercise-name"
          label="Nome"
          placeholder="Ex.: Supino inclinado com halteres"
          maxLength={225}
          autoFocus
          value={name}
          error={errors.name}
          onChange={(event) => {
            setName(event.target.value);
            clearError("name");
          }}
        />

        <MusclePicker
          legend="Músculo primário"
          value={primaryMuscle}
          error={errors.primaryMuscle}
          onChange={choosePrimary}
        />

        <MusclePicker
          legend="Músculo secundário"
          noneLabel="Nenhum"
          value={secondaryMuscle}
          disabledMuscle={primaryMuscle}
          error={errors.secondaryMuscle}
          onChange={(muscle) => {
            setSecondaryMuscle(muscle);
            clearError("secondaryMuscle");
          }}
        />

        <Field
          id="exercise-description"
          label="Descrição"
          hint="Opcional, até 500 caracteres"
          placeholder="Ex.: Banco a 30°, descer até tocar o peito"
          maxLength={500}
          value={description}
          error={errors.description}
          onChange={(event) => {
            setDescription(event.target.value);
            clearError("description");
          }}
        />
      </form>
    </Modal>
  );
}
