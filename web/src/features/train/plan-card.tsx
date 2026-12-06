"use client";

import { ClipboardCheck, SquarePen } from "lucide-react";
import Link from "next/link";
import { ActionMenu } from "@/components/ui/action-menu";
import { ButtonLink } from "@/components/ui/button";
import { ColorDot } from "@/components/ui/color-dot";
import { PrimaryButton } from "@/components/ui/primary-button";
import { SurfaceCard } from "@/components/ui/surface-card";
import type { PlaylistSummary } from "@/contracts/playlist";
import { MuscleBadge } from "@/features/exercises/muscle-badge";
import { formatCount, formatKg, formatRelative } from "@/lib/format";
import { formatPrescription } from "./exercise-entries";
import styles from "./plans.module.css";

const PREVIEW_LIMIT = 4;

type PlanCardProps = {
  plan: PlaylistSummary;
  timezone: string;
  onLog: (plan: PlaylistSummary) => void;
  onDuplicate: (plan: PlaylistSummary) => void;
  onDelete: (plan: PlaylistSummary) => void;
};

function totalSets(plan: PlaylistSummary): number {
  return plan.exercises.reduce((sum, item) => sum + (item.targetSets ?? 0), 0);
}

/** `5 exercícios · 17 séries · feito há 2 d` */
function planMeta(plan: PlaylistSummary, timezone: string): string {
  const exercises = `${formatCount(plan.exerciseCount)} ${plan.exerciseCount === 1 ? "exercício" : "exercícios"}`;
  const sets = `${formatCount(totalSets(plan))} séries`;
  const last = plan.lastPerformedAt
    ? `feito ${formatRelative(plan.lastPerformedAt, timezone)}`
    : "nunca feito";
  return [exercises, sets, last].join(" · ");
}

export function PlanCard({ plan, timezone, onLog, onDuplicate, onDelete }: PlanCardProps) {
  const preview = plan.exercises.slice(0, PREVIEW_LIMIT);
  const hidden = plan.exercises.length - preview.length;

  return (
    <SurfaceCard as="article" className={styles.routineCard}>
      <div className={styles.routineHeader}>
        <div className={styles.routineTopRow}>
          <Link href={`/train/playlists/${plan.id}`} className={styles.routineTitleLink}>
            <ColorDot color={plan.color} />
            <h2 className={styles.routineTitle}>{plan.name}</h2>
          </Link>

          <ActionMenu
            label={`Opções de ${plan.name}`}
            items={[
              { label: "Duplicar ficha", onSelect: () => onDuplicate(plan) },
              { label: "Excluir ficha", onSelect: () => onDelete(plan), tone: "danger" },
            ]}
          />
        </div>

        {plan.description ? (
          <p className={styles.routineDescription}>{plan.description}</p>
        ) : null}

        <p className={`${styles.routineMeta} tabular-nums`}>{planMeta(plan, timezone)}</p>
      </div>

      {preview.length > 0 ? (
        <ul className={styles.exerciseRows}>
          {preview.map((item) => (
            <li key={item.id} className={styles.exerciseRow}>
              <span className={styles.exerciseName}>
                {item.exerciseName}
                {item.primaryMuscle ? <MuscleBadge muscle={item.primaryMuscle} /> : null}
              </span>
              <span className={`${styles.exercisePrescription} tabular-nums`}>
                {formatPrescription(item, formatKg)}
              </span>
            </li>
          ))}
          {hidden > 0 ? (
            <li className={`${styles.exerciseRow} ${styles.moreExercises}`}>
              +{hidden} {hidden === 1 ? "exercício" : "exercícios"}
            </li>
          ) : null}
        </ul>
      ) : (
        <p className={styles.emptyHint}>Nenhum exercício adicionado a esta ficha ainda.</p>
      )}

      <div className={styles.routineActionsRow}>
        <PrimaryButton
          fullWidth
          icon={<ClipboardCheck size={16} strokeWidth={1.75} />}
          onClick={() => onLog(plan)}
        >
          Registrar treino
        </PrimaryButton>

        <ButtonLink
          href={`/train/playlists/${plan.id}`}
          variant="secondary"
          size="icon"
          className={styles.editRoutineButton}
          aria-label={`Editar ${plan.name}`}
        >
          <SquarePen size={18} strokeWidth={1.75} aria-hidden="true" />
        </ButtonLink>
      </div>
    </SurfaceCard>
  );
}
