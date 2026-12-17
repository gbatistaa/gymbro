import { vividColor } from "./vivid-color";

function normalize(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toLowerCase();
}

/**
 * Cor do músculo, derivada do nome (ignorando caixa e acentos): a mesma em toda a interface, também
 * para músculos fora do catálogo. O nome sempre a acompanha, para que a informação não dependa só
 * da cor.
 */
export function muscleColor(name: string): string {
  return vividColor(normalize(name));
}

const MUSCLE_NAMES = [
  "Peito",
  "Costas",
  "Ombro",
  "Bíceps",
  "Tríceps",
  "Antebraço",
  "Quadríceps",
  "Posterior",
  "Glúteos",
  "Panturrilha",
  "Abdômen",
] as const;

export type MuscleGroup = { name: (typeof MUSCLE_NAMES)[number]; color: string };

/** Grupos musculares fixos do app. */
export const MUSCLE_GROUPS: readonly MuscleGroup[] = MUSCLE_NAMES.map((name) => ({
  name,
  color: muscleColor(name),
}));

const GROUP_BY_KEY = new Map<string, MuscleGroup>(
  MUSCLE_GROUPS.map((group) => [normalize(group.name), group]),
);

/** Grupo do catálogo com esse nome, ignorando caixa e acentos. */
export function findMuscleGroup(name: string): MuscleGroup | undefined {
  return GROUP_BY_KEY.get(normalize(name));
}
