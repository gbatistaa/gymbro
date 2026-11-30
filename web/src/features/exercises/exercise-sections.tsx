import { useId } from "react";
import type { Exercise } from "@/contracts/exercise";
import type { CssVariables } from "@/lib/css-variables";
import { formatCount } from "@/lib/format";
import { groupByMuscle, type MuscleSection } from "./group-by-muscle";
import { MuscleTag } from "./muscle-tag";
import styles from "./exercises.module.css";

type ExerciseSectionsProps = {
  exercises: readonly Exercise[];
};

/** Exercícios agrupados pelo músculo primário, cada grupo com a sua cor. */
export function ExerciseSections({ exercises }: ExerciseSectionsProps) {
  return (
    <div className={styles.sections}>
      {groupByMuscle(exercises).map((section) => (
        <MuscleSectionBlock key={section.muscle} section={section} />
      ))}
    </div>
  );
}

function MuscleSectionBlock({ section }: { section: MuscleSection }) {
  const headingId = useId();
  const style: CssVariables = { "--muscle-color": section.color };
  const count = section.exercises.length;

  return (
    <section className={styles.section} style={style} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.sectionHeading}>
        <span className={styles.muscleDot} aria-hidden="true" />
        <span className={styles.sectionName}>{section.muscle}</span>
        <span className={`${styles.sectionCount} tabular-nums`}>
          {formatCount(count)} {count === 1 ? "exercício" : "exercícios"}
        </span>
      </h2>

      <ul className={styles.exerciseList}>
        {section.exercises.map((exercise) => (
          <ExerciseRow key={exercise.id} exercise={exercise} />
        ))}
      </ul>
    </section>
  );
}

function ExerciseRow({ exercise }: { exercise: Exercise }) {
  return (
    <li className={styles.exerciseRow}>
      <div className={styles.exerciseHeading}>
        <span className={styles.exerciseName}>{exercise.name}</span>
        {exercise.equipment ? (
          <span className={styles.exerciseEquipment}>{exercise.equipment}</span>
        ) : null}
      </div>
      {exercise.secondaryMuscle ? (
        <span className={styles.secondary}>
          Secundário <MuscleTag muscle={exercise.secondaryMuscle} />
        </span>
      ) : null}
      {exercise.description ? (
        <p className={styles.exerciseDescription}>{exercise.description}</p>
      ) : null}
    </li>
  );
}
