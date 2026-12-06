import { SectionHeader } from "@/components/ui/section-header";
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

export function RecentPrsCard({ sectionLabel, items }: RecentPrsCardProps) {
  return (
    <section className={styles.section}>
      <SectionHeader>{sectionLabel}</SectionHeader>

      <SurfaceCard as="div" className={styles.listCard}>
        {items.length === 0 ? (
          <p className={styles.emptyText}>
            Registre um treino com carga para acompanhar seus recordes pessoais.
          </p>
        ) : (
          <ul className={styles.rowList}>
            {items.map((item) => (
              <li key={item.id} className={styles.row}>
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
          </ul>
        )}
      </SurfaceCard>
    </section>
  );
}
