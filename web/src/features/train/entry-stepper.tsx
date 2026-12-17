"use client";

import { Minus, Plus } from "lucide-react";
import type { StepDirection } from "./exercise-entries";
import styles from "./plans.module.css";

type EntryStepperProps = {
  id: string;
  label: string;
  unit?: string;
  value: string;
  error?: string;
  /** `decimal` abre o teclado com vírgula (carga); `numeric` só dígitos (séries, reps). */
  inputMode: "decimal" | "numeric";
  /** O numeral dominante da tela: só a carga do exercício em foco. */
  isProminent?: boolean;
  onChange: (value: string) => void;
  onStep: (direction: StepDirection) => void;
};

/** Ajuste de um número com uma mão: `-` e `+` de 48px em volta do numeral, que também aceita digitação. */
export function EntryStepper({
  id,
  label,
  unit,
  value,
  error,
  inputMode,
  isProminent = false,
  onChange,
  onStep,
}: EntryStepperProps) {
  const errorId = `${id}-error`;

  return (
    <div className={styles.stepper}>
      <label className={styles.stepperLabel} htmlFor={id}>
        {label}
        {unit ? <span className={styles.stepperUnit}>{unit}</span> : null}
      </label>

      <div className={styles.stepperControl}>
        <button
          type="button"
          className={styles.stepperButton}
          aria-label={`Diminuir ${label.toLowerCase()}`}
          onClick={() => onStep(-1)}
        >
          <Minus size={20} strokeWidth={2} aria-hidden="true" />
        </button>
        <input
          id={id}
          type="text"
          inputMode={inputMode}
          autoComplete="off"
          className={[styles.stepperInput, isProminent ? styles.stepperInputProminent : null]
            .filter(Boolean)
            .join(" ")}
          value={value}
          placeholder="0"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          className={styles.stepperButton}
          aria-label={`Aumentar ${label.toLowerCase()}`}
          onClick={() => onStep(1)}
        >
          <Plus size={20} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      {error ? (
        <p id={errorId} className={styles.stepperError} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
