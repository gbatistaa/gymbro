"use client";

import { useId } from "react";
import type { Exercise } from "@/contracts/exercise";
import type { CssVariables } from "@/lib/css-variables";
import { formatCount } from "@/lib/format";
import { ExerciseRow, type ExerciseActions } from "./exercise-row";
import { groupByMuscle, type MuscleSection } from "./group-by-muscle";
import styles from "./exercises.module.css";

type ExerciseResultsProps = ExerciseActions & {
  exercises: readonly Exercise[];
  /** Agrupa pelo músculo primário; sem isso, uma lista única na ordem recebida. */
  grouped: boolean;
};

/** Resultado da biblioteca: por grupo muscular ou numa lista única, conforme a ordenação. */
export function ExerciseResults({ exercises, grouped, onEdit, onDelete }: ExerciseResultsProps) {
  if (!grouped) {
    return (
      <ul className={`${styles.exerciseList} ${styles.exerciseListFlat}`}>
        {exercises.map((exercise) => (
          <ExerciseRow key={exercise.id} exercise={exercise} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </ul>
    );
  }

  return (
    <div className={styles.sections}>
      {groupByMuscle(exercises).map((section) => (
        <MuscleSectionBlock
          key={section.muscle}
          section={section}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

type MuscleSectionBlockProps = ExerciseActions & {
  section: MuscleSection;
};

function MuscleSectionBlock({ section, onEdit, onDelete }: MuscleSectionBlockProps) {
  const headingId = useId();
  const count = section.exercises.length;
  const style: CssVariables = { "--muscle-color": section.color };

  return (
    <section className={styles.section} style={style} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.sectionHeading}>
        <span className={styles.sectionDot} aria-hidden="true" />
        <span className={styles.sectionName}>{section.muscle}</span>
        <span className={`${styles.sectionCount} tabular-nums`}>
          {formatCount(count)} {count === 1 ? "exercício" : "exercícios"}
        </span>
      </h2>

      <ul className={styles.exerciseList}>
        {section.exercises.map((exercise) => (
          <ExerciseRow key={exercise.id} exercise={exercise} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </ul>
    </section>
  );
}
