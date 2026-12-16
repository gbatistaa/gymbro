"use client";

import { ChevronDown, Trash2 } from "lucide-react";
import { useState } from "react";
import { MuscleBadge } from "@/features/exercises/muscle-badge";
import { EntryStepper } from "./entry-stepper";
import {
  stepEntryValue,
  type EntryErrorMap,
  type EntryField,
  type ExerciseEntry,
  type StepDirection,
} from "./exercise-entries";
import styles from "./plans.module.css";

type ExerciseEntryListProps = {
  entries: readonly ExerciseEntry[];
  errors: EntryErrorMap;
  emptyText: string;
  onChange: (key: string, field: EntryField, value: string) => void;
  onRemove: (key: string) => void;
};

/** `3 × 10 · 80 kg`, ou `3 × 10 · peso corporal` sem carga. */
function prescriptionOf(entry: ExerciseEntry): string {
  const load = entry.weightKg.trim() === "" ? "peso corporal" : `${entry.weightKg} kg`;
  return `${entry.sets || "—"} × ${entry.reps || "—"} · ${load}`;
}

function hasErrors(errors: EntryErrorMap, key: string): boolean {
  return Object.values(errors[key] ?? {}).some((message) => message !== undefined);
}

/**
 * Caderno do treino: uma linha por exercício (`01 Supino — 3 × 10 · 80 kg`). Tocar na linha foca o
 * exercício e abre os ajustes com `-` / `+`; linhas com erro abrem sozinhas.
 */
export function ExerciseEntryList({ entries, errors, emptyText, onChange, onRemove }: ExerciseEntryListProps) {
  const [focusedKey, setFocusedKey] = useState<string | null>(entries[0]?.key ?? null);

  if (entries.length === 0) {
    return <p className={styles.emptyHint}>{emptyText}</p>;
  }

  return (
    <ol className={styles.entryList}>
      {entries.map((entry, index) => {
        const isOpen = entry.key === focusedKey || hasErrors(errors, entry.key);
        const panelId = `entry-panel-${entry.key}`;
        const entryErrors = errors[entry.key] ?? {};
        const step = (field: EntryField) => (direction: StepDirection) =>
          onChange(entry.key, field, stepEntryValue(entry[field], field, direction));

        return (
          <li key={entry.key} className={[styles.entryRow, isOpen ? styles.entryRowOpen : null].filter(Boolean).join(" ")}>
            <div className={styles.entryTop}>
              <button
                type="button"
                className={styles.entrySummary}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setFocusedKey(isOpen ? null : entry.key)}
              >
                <span className={`${styles.entryOrder} tabular-nums`}>{String(index + 1).padStart(2, "0")}</span>
                <span className={styles.entryTitle}>
                  <span className={styles.entryName}>{entry.exerciseName}</span>
                  <span className={styles.entryMeta}>
                    {entry.muscle ? <MuscleBadge muscle={entry.muscle} /> : null}
                    <span className={`${styles.entryPrescription} tabular-nums`}>{prescriptionOf(entry)}</span>
                  </span>
                </span>
                <ChevronDown size={18} strokeWidth={1.75} className={styles.entryChevron} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={styles.entryRemove}
                aria-label={`Remover ${entry.exerciseName}`}
                onClick={() => onRemove(entry.key)}
              >
                <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            {isOpen ? (
              <div id={panelId} className={styles.entryPanel}>
                <EntryStepper
                  id={`weight-${entry.key}`}
                  label="Carga"
                  unit="kg"
                  inputMode="decimal"
                  isProminent
                  value={entry.weightKg}
                  error={entryErrors.weightKg}
                  onChange={(value) => onChange(entry.key, "weightKg", value)}
                  onStep={step("weightKg")}
                />
                <div className={styles.entryPanelPair}>
                  <EntryStepper
                    id={`sets-${entry.key}`}
                    label="Séries"
                    inputMode="numeric"
                    value={entry.sets}
                    error={entryErrors.sets}
                    onChange={(value) => onChange(entry.key, "sets", value)}
                    onStep={step("sets")}
                  />
                  <EntryStepper
                    id={`reps-${entry.key}`}
                    label="Reps"
                    inputMode="numeric"
                    value={entry.reps}
                    error={entryErrors.reps}
                    onChange={(value) => onChange(entry.key, "reps", value)}
                    onStep={step("reps")}
                  />
                </div>
              </div>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
