"use client";

import { ActionMenu } from "@/components/ui/action-menu";
import { Badge } from "@/components/ui/badge";
import type { Exercise } from "@/contracts/exercise";
import { formatKg } from "@/lib/format";
import { MuscleBadge } from "./muscle-badge";
import styles from "./exercises.module.css";

export type ExerciseActions = {
  onEdit: (exercise: Exercise) => void;
  onDelete: (exercise: Exercise) => void;
};

type ExerciseRowProps = ExerciseActions & {
  exercise: Exercise;
};

/** Metadados secundários na ordem de leitura: `Secundário: Tríceps · Barra · progressão +2,5 kg`. */
function secondaryFacts(exercise: Exercise): string[] {
  return [
    exercise.secondaryMuscle ? `Secundário: ${exercise.secondaryMuscle}` : null,
    exercise.equipment ?? null,
    exercise.incrementKg ? `progressão +${formatKg(exercise.incrementKg)} kg` : null,
  ].filter((fact): fact is string => fact !== null);
}

/** Um exercício da biblioteca numa linha de livro-razão; ações se for do usuário. */
export function ExerciseRow({ exercise, onEdit, onDelete }: ExerciseRowProps) {
  const facts = secondaryFacts(exercise);

  return (
    <li className={styles.exerciseRow}>
      <div className={styles.exerciseHeading}>
        <div className={styles.exerciseTitle}>
          <span className={styles.exerciseName}>{exercise.name}</span>
          {exercise.isCustom ? null : <Badge tone="neutral">Catálogo</Badge>}
        </div>
        {exercise.isCustom ? (
          <ActionMenu
            label={`Opções de ${exercise.name}`}
            items={[
              { label: "Editar exercício", onSelect: () => onEdit(exercise) },
              { label: "Excluir exercício", onSelect: () => onDelete(exercise), tone: "danger" },
            ]}
          />
        ) : null}
      </div>

      <p className={styles.factsLine}>
        <MuscleBadge muscle={exercise.primaryMuscle} />
        {facts.map((fact) => (
          <span key={fact} className={styles.fact}>
            {fact}
          </span>
        ))}
      </p>

      {exercise.description ? (
        <p className={styles.exerciseDescription}>{exercise.description}</p>
      ) : null}
    </li>
  );
}
