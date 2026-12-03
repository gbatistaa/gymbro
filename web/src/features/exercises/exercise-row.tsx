"use client";

import type { ReactNode } from "react";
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

/** Um exercício da biblioteca: músculos, aparelho, progressão e descrição; ações se for do usuário. */
export function ExerciseRow({ exercise, onEdit, onDelete }: ExerciseRowProps) {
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

      <dl className={styles.facts}>
        <Fact label="Primário">
          <MuscleBadge muscle={exercise.primaryMuscle} />
        </Fact>
        {exercise.secondaryMuscle ? (
          <Fact label="Secundário">
            <MuscleBadge muscle={exercise.secondaryMuscle} />
          </Fact>
        ) : null}
        {exercise.equipment ? (
          <Fact label="Aparelho">
            <Badge tone="neutral">{exercise.equipment}</Badge>
          </Fact>
        ) : null}
        {exercise.incrementKg ? (
          <Fact label="Progressão">
            <span className={`${styles.factValue} tabular-nums`}>+{formatKg(exercise.incrementKg)}</span>
          </Fact>
        ) : null}
      </dl>

      {exercise.description ? (
        <p className={styles.exerciseDescription}>{exercise.description}</p>
      ) : null}
    </li>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.fact}>
      <dt className={styles.factLabel}>{label}</dt>
      <dd className={styles.factBody}>{children}</dd>
    </div>
  );
}
