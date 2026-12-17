import { Trophy } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionLabel } from "@/components/ui/section-label";
import { SurfaceCard } from "@/components/ui/surface-card";
import styles from "./home.module.css";

export type RecentPr = {
  id: string;
  exerciseName: string;
  e1rmValue: string;
  relativeDate: string;
  weight: string;
  repsUnit: string;
};

type RecentPrsCardProps = {
  sectionLabel: string;
  items: readonly RecentPr[];
};

/** Recordes recentes num grupo de linhas, cada uma com o troféu na cor de recorde. */
export function RecentPrsCard({ sectionLabel, items }: RecentPrsCardProps) {
  return (
    <section className={styles.section}>
      <SectionLabel>{sectionLabel}</SectionLabel>

      {items.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="Nenhum recorde ainda"
          description="Registre um treino com carga para acompanhar seus recordes pessoais."
        />
      ) : (
        <SurfaceCard as="ul" variant="list" className={styles.rowList}>
          {items.map((item) => (
            <li key={item.id} className={styles.row}>
              <span className={`${styles.rowIcon} ${styles.rowIconRecord}`} aria-hidden="true">
                <Trophy size={16} strokeWidth={2} />
              </span>
              <div className={styles.rowMain}>
                <span className={styles.rowTitle}>{item.exerciseName}</span>
                <span className={styles.rowMeta}>
                  e1RM {item.e1rmValue} · {item.relativeDate}
                </span>
              </div>

              <span className={styles.rowFigure}>
                <span className={styles.rowFigureValue}>{item.weight}</span> {item.repsUnit}
              </span>
            </li>
          ))}
        </SurfaceCard>
      )}
    </section>
  );
}
