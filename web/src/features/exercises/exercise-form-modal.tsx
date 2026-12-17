"use client";

import { useAsyncAction } from "@/lib/use-async-action";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { ChipPicker } from "@/components/ui/chip-picker";
import { Field } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import {
  exerciseFormSchema,
  exerciseSchema,
  type Exercise,
  type ExerciseFormInput,
} from "@/contracts/exercise";
import { request } from "@/lib/http";
import { notifyApiError, notifyValidation } from "@/lib/notify";
import { equipmentChoices } from "./equipment-types";
import { MusclePicker } from "./muscle-picker";
import styles from "./exercises.module.css";

const FORM_ID = "exercise-form";

type ExerciseField = keyof ExerciseFormInput;
type ExerciseFieldErrors = Partial<Record<ExerciseField, string>>;

const FIELDS: readonly ExerciseField[] = [
  "name",
  "primaryMuscle",
  "secondaryMuscle",
  "equipment",
  "description",
];

function isExerciseField(value: unknown): value is ExerciseField {
  return FIELDS.some((field) => field === value);
}

function fieldErrors(issues: readonly { path: readonly PropertyKey[]; message: string }[]) {
  const errors: ExerciseFieldErrors = {};
  for (const issue of issues) {
    const field = issue.path[0];
    if (isExerciseField(field) && !errors[field]) errors[field] = issue.message;
  }
  return errors;
}

/** Envia o formulário: `POST` para um exercício novo, `PUT` para editar um existente. */
function saveExercise(form: ExerciseFormInput, exerciseId: string | null): Promise<Exercise> {
  const data = {
    name: form.name,
    primaryMuscle: form.primaryMuscle,
    secondaryMuscle: form.secondaryMuscle,
    equipment: form.equipment || null,
    description: form.description || null,
  };
  return request(
    exerciseId
      ? { method: "PUT", url: `/api/exercises/${exerciseId}`, data }
      : { method: "POST", url: "/api/exercises", data },
    exerciseSchema,
  );
}

type ExerciseFormModalProps = {
  /** Exercício em edição; ausente cria um novo. */
  exercise?: Exercise;
  onSaved: (exercise: Exercise) => void;
  onClose: () => void;
};

/** Cria ou edita um exercício da biblioteca do usuário. */
export function ExerciseFormModal({ exercise, onSaved, onClose }: ExerciseFormModalProps) {
  const isEditing = exercise !== undefined;
  const [name, setName] = useState(exercise?.name ?? "");
  const [primaryMuscle, setPrimaryMuscle] = useState<string | null>(exercise?.primaryMuscle ?? null);
  const [secondaryMuscle, setSecondaryMuscle] = useState<string | null>(
    exercise?.secondaryMuscle ?? null,
  );
  const [equipment, setEquipment] = useState<string | null>(exercise?.equipment ?? null);
  const [description, setDescription] = useState(exercise?.description ?? "");
  const [errors, setErrors] = useState<ExerciseFieldErrors>({});
  const { state, isBusy, run } = useAsyncAction();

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
    if (isBusy) return;

    const parsed = exerciseFormSchema.safeParse({
      name,
      primaryMuscle: primaryMuscle ?? "",
      secondaryMuscle,
      equipment,
      description,
    });

    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error.issues));
      notifyValidation(parsed.error);
      return;
    }

    setErrors({});
    void run(
      () =>
        saveExercise(parsed.data, exercise?.id ?? null),
      {
        onSuccess: onSaved,
        onError: notifyApiError,
      },
    );
  }

  return (
    <Modal
      title={isEditing ? "Editar exercício" : "Novo exercício"}
      description={
        isEditing
          ? "As mudanças valem para todas as fichas e para o histórico deste exercício."
          : "O exercício entra na sua biblioteca e pode ser usado em qualquer ficha."
      }
      size="large"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isBusy}>
            Cancelar
          </Button>
          <Button type="submit" form={FORM_ID} action={{ state, pendingLabel: "Salvando", successLabel: isEditing ? "Salvo" : "Exercício criado" }}>
            {isEditing ? "Salvar alterações" : "Criar exercício"}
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

        <ChipPicker
          legend="Aparelho"
          noneLabel="Nenhum"
          options={equipmentChoices(equipment).map((type) => ({ value: type, label: type }))}
          value={equipment}
          error={errors.equipment}
          onChange={(type) => {
            setEquipment(type);
            clearError("equipment");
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
