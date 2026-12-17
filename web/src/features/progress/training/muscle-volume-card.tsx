import { Activity } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import type { MuscleVolume } from "@/contracts/analytics";
import { muscleColor } from "@/features/exercises/muscle-groups";
import type { CssVariables } from "@/lib/css-variables";
import { formatCount, formatVolume } from "@/lib/format";
import styles from "../progress.module.css";

function barStyle(muscle: MuscleVolume, maxSets: number): CssVariables {
  return {
    "--muscle-color": muscleColor(muscle.muscle),
    "--muscle-share": `${Math.max(4, Math.round((muscle.sets / maxSets) * 100))}%`,
  };
}

/** Distribuição das séries por grupo muscular nas últimas 12 semanas, em trilhos de instrumento. */
export function MuscleVolumeCard({ muscles }: { muscles: readonly MuscleVolume[] }) {
  const maxSets = Math.max(1, ...muscles.map((muscle) => muscle.sets));

  return (
    <section className={styles.section} aria-labelledby="muscles-title">
      <div className={styles.sectionHeader}>
        <h2 id="muscles-title" className={styles.sectionTitle}>Séries por músculo</h2>
        <span className={styles.sectionCount}>últimas 12 semanas</span>
      </div>

      {muscles.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="Sem séries registradas"
          description="Registre séries com carga para ver a distribuição por grupo muscular."
        />
      ) : (
        <ul className={styles.muscleList}>
          {muscles.map((muscle) => (
            <li key={muscle.muscle} className={styles.muscleRow} style={barStyle(muscle, maxSets)}>
              <div className={styles.muscleTop}>
                <span className={styles.muscleName}>{muscle.muscle}</span>
                <span className={styles.muscleStats}>
                  <strong>{formatCount(muscle.sets)}</strong> {muscle.sets === 1 ? "série" : "séries"} ·{" "}
                  {formatVolume(muscle.volume)}
                </span>
              </div>
              <div className={styles.muscleTrack} aria-hidden="true">
                <div className={styles.muscleFill} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
