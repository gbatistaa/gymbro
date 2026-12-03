/** Tipos de aparelho sugeridos no formulário de exercício. */
export const EQUIPMENT_TYPES = [
  "Barra",
  "Barra W",
  "Halteres",
  "Máquina",
  "Cabo",
  "Smith",
  "Kettlebell",
  "Elástico",
  "Peso corporal",
] as const;

/**
 * Sugestões mais o valor atual, se ele for um aparelho fora da lista (exercício antigo ou do
 * catálogo): assim a edição nunca perde o valor que já existe.
 */
export function equipmentChoices(current: string | null): string[] {
  const known = EQUIPMENT_TYPES.some((type) => type.toLowerCase() === current?.trim().toLowerCase());
  return current && !known ? [...EQUIPMENT_TYPES, current] : [...EQUIPMENT_TYPES];
}
