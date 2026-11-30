"use client";

import { useId } from "react";
import type { CssVariables } from "@/lib/css-variables";
import styles from "./ui.module.css";

export type ChipOption = {
  value: string;
  label: string;
  /** Cor hex da opção; sem ela o chip usa o estilo neutro. */
  color?: string;
  disabled?: boolean;
};

type ChipPickerProps = {
  legend: string;
  options: readonly ChipOption[];
  value: string | null;
  onChange: (value: string | null) => void;
  /** Rótulo da opção "nenhum"; sem ele a escolha é obrigatória. */
  noneLabel?: string;
  error?: string;
};

/** Escolha única entre opções sempre visíveis, em chips. Usa rádios nativos (setas, leitor de tela). */
export function ChipPicker({ legend, options, value, onChange, noneLabel, error }: ChipPickerProps) {
  const name = useId();
  const errorId = error ? `${name}-error` : undefined;

  return (
    <fieldset className={styles.chipPicker} aria-describedby={errorId}>
      <legend className={styles.chipLegend}>{legend}</legend>

      <div className={styles.chipGrid}>
        {noneLabel ? (
          <Chip
            name={name}
            option={{ value: "", label: noneLabel }}
            checked={value === null}
            onSelect={() => onChange(null)}
          />
        ) : null}
        {options.map((option) => (
          <Chip
            key={option.value}
            name={name}
            option={option}
            checked={value === option.value}
            onSelect={() => onChange(option.value)}
          />
        ))}
      </div>

      {error ? (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

type ChipProps = {
  name: string;
  option: ChipOption;
  checked: boolean;
  onSelect: () => void;
};

function Chip({ name, option, checked, onSelect }: ChipProps) {
  const style: CssVariables | undefined = option.color ? { "--chip-color": option.color } : undefined;

  return (
    <label className={[styles.chip, option.color ? styles.chipColored : null].filter(Boolean).join(" ")} style={style}>
      <input
        type="radio"
        name={name}
        className={styles.chipInput}
        checked={checked}
        disabled={option.disabled}
        onChange={onSelect}
      />
      <span className={styles.chipLabel}>{option.label}</span>
    </label>
  );
}
