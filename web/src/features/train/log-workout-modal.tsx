"use client";

import { useAsyncAction } from "@/lib/use-async-action";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { completionSchema, type Completion } from "@/contracts/completion";
import { playlistDetailSchema, type PlaylistDetail } from "@/contracts/playlist";
import { formatCount, formatVolume } from "@/lib/format";
import { request } from "@/lib/http";
import { notifyApiError, notifyErrors } from "@/lib/notify";
import { useResource } from "@/lib/use-resource";
import { entryErrorMessages, entryFromPlanItem, summarizeEntries, validateEntries } from "./exercise-entries";
import { ExerciseEntryList } from "./exercise-entry-list";
import { ExerciseSearch } from "./exercise-search";
import styles from "./plans.module.css";
import { useExerciseEntries } from "./use-exercise-entries";

type LogWorkoutModalProps = {
  planId: string;
  planName: string;
  onLogged: (completion: Completion) => void;
  onClose: () => void;
};

/** Registra o que foi executado para uma rotina: carga, séries e repetições por exercício. */
export function LogWorkoutModal({ planId, planName, onLogged, onClose }: LogWorkoutModalProps) {
  const plan = useResource(`plan:${planId}`, () =>
    request({ url: `/api/playlists/${planId}` }, playlistDetailSchema),
  );

  return (
    <Modal
      title={`Registrar treino · ${planName}`}
      description="Ajuste o que você realmente executou hoje. Cada série soma no seu volume e recordes."
      size="large"
      onClose={onClose}
    >
      {plan.isLoading ? (
        <Skeleton lines={4} label="Carregando rotina…" />
      ) : plan.error || !plan.data ? (
        <ErrorState
          message={plan.error ?? "Não foi possível carregar a rotina."}
          onRetry={plan.reload}
        />
      ) : (
        <LogWorkoutForm plan={plan.data} onLogged={onLogged} onClose={onClose} />
      )}
    </Modal>
  );
}

type LogWorkoutFormProps = {
  plan: PlaylistDetail;
  onLogged: (completion: Completion) => void;
  onClose: () => void;
};

function LogWorkoutForm({ plan, onLogged, onClose }: LogWorkoutFormProps) {
  const exercises = useExerciseEntries(plan.exercises.map(entryFromPlanItem));
  const [isAdding, setIsAdding] = useState(false);
  const { state, isBusy, run } = useAsyncAction();

  async function save() {
    if (isBusy) return;

    const validated = validateEntries(exercises.entries);
    if (!validated.ok) {
      exercises.setErrors(validated.errors);
      notifyErrors(entryErrorMessages(exercises.entries, validated.errors));
      return;
    }

    exercises.setErrors({});
    void run(
      () =>
        request(
          {
            method: "POST",
            url: `/api/playlists/${plan.id}/completions`,
            data: { exercises: validated.values },
          },
          completionSchema,
        ),
      {
        onSuccess: onLogged,
        onError: notifyApiError,
      },
    );
  }

  const hasExercises = exercises.entries.length > 0;
  const summary = summarizeEntries(exercises.entries);

  return (
    <>
      <p className={styles.sectionTitle}>Exercícios executados · {exercises.entries.length}</p>
      <ExerciseEntryList
        entries={exercises.entries}
        errors={exercises.errors}
        emptyText="Esta rotina não tem exercícios. Adicione o que você fez ou apenas marque como concluída."
        onChange={exercises.update}
        onRemove={exercises.remove}
      />

      {isAdding ? (
        <ExerciseSearch
          excludedIds={exercises.excludedIds}
          onSelect={(exercise) => {
            exercises.add(exercise);
            setIsAdding(false);
          }}
        />
      ) : (
        <Button type="button" variant="ghost" onClick={() => setIsAdding(true)}>
          <Plus size={15} aria-hidden="true" />
          Adicionar outro exercício
        </Button>
      )}

      <div className={styles.logFooter}>
        {hasExercises ? (
          <p className={styles.logSummary} aria-live="polite">
            <strong>{formatCount(summary.exercises)}</strong> {summary.exercises === 1 ? "exercício" : "exercícios"} ·{" "}
            <strong>{formatCount(summary.sets)}</strong> {summary.sets === 1 ? "série" : "séries"} ·{" "}
            <strong>{formatVolume(summary.volumeKg)}</strong> de volume
          </p>
        ) : null}
        <div className={styles.logActions}>
          <Button variant="secondary" onClick={onClose} disabled={isBusy}>
            Cancelar
          </Button>
          <Button onClick={save} action={{ state, pendingLabel: "Salvando", successLabel: "Treino salvo" }}>
            {hasExercises ? "Salvar treino" : "Marcar como feito"}
          </Button>
        </div>
      </div>
    </>
  );
}
