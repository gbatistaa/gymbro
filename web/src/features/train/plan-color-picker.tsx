"use client";

import { Pipette } from "lucide-react";
import { useId } from "react";
import type { CssVariables } from "@/lib/css-variables";
import styles from "./plans.module.css";

/** Sugestões de cor; qualquer outra pode ser escolhida no seletor personalizado. */
const PRESET_COLORS = [
  "#FF5500",
  "#60A5FA",
  "#A78BFA",
  "#F472B6",
  "#FB923C",
  "#FACC15",
  "#22D3EE",
] as const;

const CUSTOM_FALLBACK = "#FF5500";

type PlanColorPickerProps = {
  /** `null` usa o ponto neutro padrão. */
  value: string | null;
  onChange: (color: string | null) => void;
};

function isPreset(color: string | null): boolean {
  return PRESET_COLORS.some((preset) => preset === color);
}

/** Cor que identifica a ficha: padrão, uma das sugestões ou qualquer cor em hexadecimal. */
export function PlanColorPicker({ value, onChange }: PlanColorPickerProps) {
  const name = useId();
  const customId = useId();
  const isCustom = value !== null && !isPreset(value);
  const customStyle: CssVariables = { "--swatch-color": isCustom ? value : "transparent" };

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
        {PRESET_COLORS.map((color) => (
          <Swatch
            key={color}
            name={name}
            label={color}
            color={color}
            checked={value === color}
            onSelect={() => onChange(color)}
          />
        ))}

        <label
          htmlFor={customId}
          className={[styles.swatch, styles.customSwatch, isCustom ? styles.swatchChecked : null]
            .filter(Boolean)
            .join(" ")}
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
          <Pipette size={15} strokeWidth={1.75} aria-hidden="true" />
        </label>
      </div>
    </fieldset>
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
    </label>
  );
}
