"use client";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { exerciseRemovalSchema, type Exercise, type ExerciseRemoval } from "@/contracts/exercise";
import { request } from "@/lib/http";
import { notifyApiError, notifySuccess } from "@/lib/notify";

type DeleteExerciseDialogProps = {
  exercise: Exercise;
  onDeleted: () => void;
  onCancel: () => void;
};

function removalMessage(name: string, removal: ExerciseRemoval): string {
  return removal.outcome === "DELETED"
    ? `"${name}" excluído.`
    : `"${name}" foi arquivado: ele está em fichas ou no seu histórico, que continuam intactos.`;
}

/** Confirma e exclui um exercício próprio; o backend arquiva se ele já estiver em uso. */
export function DeleteExerciseDialog({ exercise, onDeleted, onCancel }: DeleteExerciseDialogProps) {
  return (
    <ConfirmDialog
      title="Excluir este exercício?"
      description={`"${exercise.name}" sai da sua biblioteca. Se ele já estiver em alguma ficha ou no seu histórico, será arquivado em vez de apagado, e os treinos registrados continuam.`}
      confirmLabel="Excluir"
      pendingLabel="Excluindo"
      successLabel="Excluído"
      onConfirm={() =>
        request({ method: "DELETE", url: `/api/exercises/${exercise.id}` }, exerciseRemovalSchema)
      }
      onConfirmed={(removal) => {
        notifySuccess(removalMessage(exercise.name, removal));
        onDeleted();
      }}
      onError={(failure) => {
        notifyApiError(failure);
        onCancel();
      }}
      onCancel={onCancel}
    />
  );
}
