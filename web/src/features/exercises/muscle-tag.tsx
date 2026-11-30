import type { CssVariables } from "@/lib/css-variables";
import { muscleColor } from "./muscle-groups";
import styles from "./exercises.module.css";

type MuscleTagProps = {
  muscle: string;
  className?: string;
};

/** Nome do grupo muscular precedido pela cor fixa do grupo. */
export function MuscleTag({ muscle, className }: MuscleTagProps) {
  const style: CssVariables = { "--muscle-color": muscleColor(muscle) };

  return (
    <span className={[styles.muscleTag, className].filter(Boolean).join(" ")} style={style}>
      <span className={styles.muscleDot} aria-hidden="true" />
      {muscle}
    </span>
  );
}
