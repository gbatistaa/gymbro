import { ChevronRight, ClipboardList, Dumbbell } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionLabel } from "@/components/ui/section-label";
import { SurfaceCard } from "@/components/ui/surface-card";
import type { Completion } from "@/contracts/completion";
import { formatCount, formatRelative, formatVolume } from "@/lib/format";
import styles from "./home.module.css";

type RecentWorkoutsCardProps = {
  items: readonly Completion[];
  timezone: string;
};

function summaryOf(completion: Completion): string {
  return completion.loggedSets > 0
    ? `${formatCount(completion.loggedSets)} séries · ${formatVolume(completion.totalVolume)}`
    : "concluído sem séries detalhadas";
}

export function RecentWorkoutsCard({ items, timezone }: RecentWorkoutsCardProps) {
  return (
    <section className={styles.section}>
      <SectionLabel
        action={
          <Link href="/treinar" className={styles.sectionLink}>
            Ver fichas
          </Link>
        }
      >
        Últimos treinos
      </SectionLabel>

      {items.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Nenhum treino registrado"
          description="Monte sua ficha ou marque um treino concluído para acompanhar sua evolução."
          action={<ButtonLink href="/treinar">Ir para fichas</ButtonLink>}
        />
      ) : (
        <SurfaceCard as="ul" variant="list" className={styles.rowList}>
          {items.map((completion) => (
            <li key={completion.id}>
              <Link
                href={`/train/playlists/${completion.playlistId}`}
                className={`${styles.row} ${styles.rowLink}`}
              >
                <span className={styles.rowIcon} aria-hidden="true">
                  <Dumbbell size={16} strokeWidth={2} />
                </span>
                <div className={styles.rowMain}>
                  <span className={styles.rowTitle}>{completion.playlistName}</span>
                  <span className={styles.rowMeta}>{summaryOf(completion)}</span>
                </div>
                <span className={styles.rowDate}>
                  {formatRelative(completion.completedAt, timezone)}
                </span>
                <ChevronRight className={styles.rowChevron} size={16} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </SurfaceCard>
      )}
    </section>
  );
}
