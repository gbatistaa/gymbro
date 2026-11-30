"use client";

import { useId } from "react";
import type { CssVariables } from "@/lib/css-variables";
import { MUSCLE_GROUPS } from "./muscle-groups";
import styles from "./exercises.module.css";

type MusclePickerProps = {
  legend: string;
  value: string | null;
  onChange: (muscle: string | null) => void;
  /** Rótulo da opção "nenhum"; sem ele a escolha é obrigatória. */
  noneLabel?: string;
  /** Grupo que não pode ser escolhido aqui (ex.: o primário, no campo secundário). */
  disabledMuscle?: string | null;
  error?: string;
};

/** Escolha de um grupo muscular do catálogo fixo, em chips com a cor de cada grupo. */
export function MusclePicker({
  legend,
  value,
  onChange,
  noneLabel,
  disabledMuscle = null,
  error,
}: MusclePickerProps) {
  const name = useId();
  const errorId = error ? `${name}-error` : undefined;

  return (
    <fieldset className={styles.picker} aria-describedby={errorId}>
      <legend className={styles.pickerLegend}>{legend}</legend>

      <div className={styles.chipGrid}>
        {noneLabel ? (
          <MuscleChip
            name={name}
            label={noneLabel}
            checked={value === null}
            onSelect={() => onChange(null)}
          />
        ) : null}
        {MUSCLE_GROUPS.map((group) => (
          <MuscleChip
            key={group.name}
            name={name}
            label={group.name}
            color={group.color}
            checked={value === group.name}
            disabled={group.name === disabledMuscle}
            onSelect={() => onChange(group.name)}
          />
        ))}
      </div>

      {error ? (
        <p id={errorId} className={styles.pickerError} role="alert">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

type MuscleChipProps = {
  name: string;
  label: string;
  color?: string;
  checked: boolean;
  disabled?: boolean;
  onSelect: () => void;
};

function MuscleChip({ name, label, color, checked, disabled = false, onSelect }: MuscleChipProps) {
  const style: CssVariables | undefined = color ? { "--muscle-color": color } : undefined;

  return (
    <label className={styles.chip} style={style}>
      <input
        type="radio"
        name={name}
        className={styles.chipInput}
        checked={checked}
        disabled={disabled}
        onChange={onSelect}
      />
      <span className={styles.chipLabel}>
        {color ? <span className={styles.muscleDot} aria-hidden="true" /> : null}
        {label}
      </span>
    </label>
  );
}
