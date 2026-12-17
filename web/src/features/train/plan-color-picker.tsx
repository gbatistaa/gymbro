"use client";

import { Check, Pipette } from "lucide-react";
import { useId } from "react";
import type { CssVariables } from "@/lib/css-variables";
import styles from "./plans.module.css";

type PresetColor = {
  color: string;
  label: string;
};

/**
 * Sugestões inspiradas nas anilhas calibradas de competição; qualquer outra cor pode ser escolhida
 * no seletor personalizado.
 */
const PRESET_COLORS: readonly PresetColor[] = [
  { color: "#FF5500", label: "Laranja industrial" },
  { color: "#E5484D", label: "Vermelho 25 kg" },
  { color: "#3B82F6", label: "Azul 20 kg" },
  { color: "#EAB308", label: "Amarelo 15 kg" },
  { color: "#E4E4E7", label: "Branco giz" },
  { color: "#71717A", label: "Grafite aço" },
];

const CUSTOM_FALLBACK = "#FF5500";

type PlanColorPickerProps = {
  /** `null` usa o ponto neutro padrão. */
  value: string | null;
  onChange: (color: string | null) => void;
};

function isPreset(color: string | null): boolean {
  return PRESET_COLORS.some((preset) => preset.color === color);
}

/** Cor que identifica a ficha: padrão, uma das sugestões ou qualquer cor em hexadecimal. */
export function PlanColorPicker({ value, onChange }: PlanColorPickerProps) {
  const name = useId();
  const customId = useId();
  const isCustom = value !== null && !isPreset(value);
  const customStyle: CssVariables | undefined = isCustom ? { "--swatch-color": value } : undefined;

  return (
    <fieldset className={styles.colorPicker}>
      <legend className={styles.colorLegend}>
        Cor da ficha
        <span className={`${styles.colorValue} tabular-nums`}>{value ?? "Padrão"}</span>
      </legend>

      <div className={styles.swatchRow}>
        <Swatch
          name={name}
          label="Padrão"
          checked={value === null}
          onSelect={() => onChange(null)}
        />
        {PRESET_COLORS.map((preset) => (
          <Swatch
            key={preset.color}
            name={name}
            label={preset.label}
            color={preset.color}
            checked={value === preset.color}
            onSelect={() => onChange(preset.color)}
          />
        ))}

        <label
          htmlFor={customId}
          className={styles.swatch}
          style={customStyle}
        >
          <input
            id={customId}
            type="color"
            className={styles.colorInput}
            aria-label="Cor personalizada"
            value={(isCustom ? value : CUSTOM_FALLBACK).toLowerCase()}
            onChange={(event) => onChange(event.target.value.toUpperCase())}
          />
          {isCustom ? <CheckMark /> : <Pipette size={15} strokeWidth={1.75} aria-hidden="true" />}
        </label>
      </div>
    </fieldset>
  );
}

function CheckMark() {
  return (
    <span className={styles.swatchCheck} aria-hidden="true">
      <Check size={16} strokeWidth={2.5} />
    </span>
  );
}

type SwatchProps = {
  name: string;
  label: string;
  color?: string;
  checked: boolean;
  onSelect: () => void;
};

function Swatch({ name, label, color, checked, onSelect }: SwatchProps) {
  const style: CssVariables | undefined = color ? { "--swatch-color": color } : undefined;

  return (
    <label
      className={[styles.swatch, color ? null : styles.defaultSwatch].filter(Boolean).join(" ")}
      style={style}
      title={label}
    >
      <input
        type="radio"
        name={name}
        className={styles.swatchInput}
        aria-label={label}
        checked={checked}
        onChange={onSelect}
      />
      {checked ? <CheckMark /> : null}
    </label>
  );
}
