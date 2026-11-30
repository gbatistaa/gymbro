"use client";

import { ChipPicker, type ChipOption } from "@/components/ui/chip-picker";
import { MUSCLE_GROUPS, OTHER_MUSCLE_COLOR, findMuscleGroup } from "./muscle-groups";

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

/**
 * Grupos do catálogo fixo, cada um com sua cor. Um valor atual fora do catálogo (exercício antigo)
 * continua disponível, para a edição não perdê-lo.
 */
function muscleOptions(value: string | null, disabledMuscle: string | null): ChipOption[] {
  const options: ChipOption[] = MUSCLE_GROUPS.map((group) => ({
    value: group.name,
    label: group.name,
    color: group.color,
    disabled: group.name === disabledMuscle,
  }));
  if (value && !findMuscleGroup(value)) {
    options.push({ value, label: value, color: OTHER_MUSCLE_COLOR, disabled: value === disabledMuscle });
  }
  return options;
}

export function MusclePicker({
  legend,
  value,
  onChange,
  noneLabel,
  disabledMuscle = null,
  error,
}: MusclePickerProps) {
  return (
    <ChipPicker
      legend={legend}
      options={muscleOptions(value, disabledMuscle)}
      value={value}
      onChange={onChange}
      noneLabel={noneLabel}
      error={error}
    />
  );
}
