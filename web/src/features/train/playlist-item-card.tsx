"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil } from "lucide-react";
import { ActionMenu } from "@/components/ui/action-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { NextTarget } from "@/contracts/analytics";
import type { PlaylistExercise } from "@/contracts/playlist";
import { MuscleBadge } from "@/features/exercises/muscle-badge";
import { formatCount, formatKg } from "@/lib/format";
import styles from "./train.module.css";

function formatRepsRange(item: PlaylistExercise): string {
  if (item.targetRepsMin != null && item.targetRepsMax != null) {
    return item.targetRepsMin === item.targetRepsMax
      ? `${item.targetRepsMin}`
      : `${item.targetRepsMin}–${item.targetRepsMax}`;
  }
  return "—";
}

function formatLoad(
  weight: number | null | undefined,
  reps: number | null | undefined,
): string | null {
  if (weight == null && reps == null) return null;
  if (weight == null) return `${formatCount(reps)} reps`;
  if (reps == null) return `${formatKg(weight)} kg`;
  return `${formatKg(weight)} kg × ${formatCount(reps)}`;
}

type ProgressionProps = {
  lastLoad: string | null;
  suggestedLoad: string | null;
};

/** Assinatura do caderno: o que foi feito e o que vem a seguir, `80 kg × 8 → 82,5 kg × 6`. */
function Progression({ lastLoad, suggestedLoad }: ProgressionProps) {
  if (!suggestedLoad) {
    return (
      <p className={`${styles.itemProgression} tabular-nums`}>
        <span className={styles.itemProgressionLabel}>Última carga</span>
        <span className={styles.itemProgressionValues}>{lastLoad ?? "sem histórico"}</span>
      </p>
    );
  }

  return (
    <p className={`${styles.itemProgression} tabular-nums`}>
      <span className={styles.itemProgressionLabel} aria-hidden="true">
        Última → sugestão
      </span>
      <span className={styles.itemProgressionValues}>
        <span className={styles.srOnly}>Última carga: </span>
        {lastLoad ?? "—"}
        <span aria-hidden="true"> → </span>
        <span className={styles.srOnly}>. Sugestão: </span>
        <span className={styles.itemProgressionNext}>{suggestedLoad}</span>
      </span>
    </p>
  );
}

type PlaylistItemCardProps = {
  item: PlaylistExercise;
  position: number;
  isArchived: boolean;
  target: NextTarget | undefined;
  /** Enquanto uma ação em andamento mexe na ficha, o card não pode ser movido nem removido. */
  isLocked: boolean;
  onEdit: (item: PlaylistExercise) => void;
  onRemove: (item: PlaylistExercise) => void;
};

export function PlaylistItemCard({
  item,
  position,
  isArchived,
  target,
  isLocked,
  onEdit,
  onRemove,
}: PlaylistItemCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id, disabled: isLocked });

  const lastLoad = target ? formatLoad(target.lastWeight, target.lastReps) : null;
  const suggestedLoad = target
    ? formatLoad(target.suggestedWeight, target.suggestedReps)
    : null;

  return (
    <li
      ref={setNodeRef}
      className={`${styles.itemSortable} ${isDragging ? styles.itemDragging : ""}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...(isLocked ? {} : listeners)}
    >
      <article className={styles.itemCard}>
        <div className={styles.itemTop}>
          <Button
            ref={setActivatorNodeRef}
            variant="ghost"
            size="icon"
            className={styles.dragHandle}
            aria-label={`Reordenar ${item.exerciseName}`}
            disabled={isLocked}
            {...attributes}
          >
            <GripVertical size={18} aria-hidden="true" />
          </Button>

          <div className={styles.itemInfo}>
            <div className={styles.itemTitleRow}>
              <h3 className={styles.itemName}>
                <span className={`${styles.itemOrder} tabular-nums`}>
                  {String(position).padStart(2, "0")}
                </span>{" "}
                {item.exerciseName}
              </h3>
              {isArchived ? <Badge tone="neutral">Arquivado</Badge> : null}
            </div>
            {item.primaryMuscle ? <MuscleBadge muscle={item.primaryMuscle} /> : null}
          </div>

          {/* Remover fica atrás do menu: dois toques, nunca colado ao Editar. */}
          <div className={styles.itemActions}>
            <Button
              variant="secondary"
              size="icon"
              aria-label={`Editar alvos de ${item.exerciseName}`}
              onClick={() => onEdit(item)}
            >
              <Pencil size={16} aria-hidden="true" />
            </Button>
            <ActionMenu
              label={`Mais ações de ${item.exerciseName}`}
              items={[
                {
                  label: "Remover da ficha",
                  tone: "danger",
                  disabled: isLocked,
                  onSelect: () => onRemove(item),
                },
              ]}
            />
          </div>
        </div>

        <dl className={`${styles.itemMetrics} tabular-nums`}>
          <div className={styles.itemMetric}>
            <dt className={styles.itemMetricLabel}>Carga-alvo</dt>
            <dd className={styles.itemMetricValue}>
              {item.targetWeightKg != null && item.targetWeightKg > 0
                ? `${formatKg(item.targetWeightKg)} kg`
                : "—"}
            </dd>
          </div>
          <div className={styles.itemMetric}>
            <dt className={styles.itemMetricLabel}>Séries × reps</dt>
            <dd className={styles.itemMetricValue}>
              {item.targetSets != null ? formatCount(item.targetSets) : "—"} ×{" "}
              {formatRepsRange(item)}
            </dd>
          </div>
          <div className={styles.itemMetric}>
            <dt className={styles.itemMetricLabel}>Descanso</dt>
            <dd className={styles.itemMetricValue}>
              {item.restSeconds != null ? `${formatCount(item.restSeconds)} s` : "—"}
            </dd>
          </div>
        </dl>

        <Progression lastLoad={lastLoad} suggestedLoad={suggestedLoad} />

        {item.note ? <p className={styles.itemNote}>{item.note}</p> : null}
      </article>
    </li>
  );
}
