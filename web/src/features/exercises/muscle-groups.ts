/**
 * Grupos musculares fixos do app, cada um com uma cor hexadecimal própria. A cor identifica o
 * grupo em toda a interface (lista de exercícios, fichas e busca); o nome sempre a acompanha, para
 * que a informação não dependa só da cor.
 */
export const MUSCLE_GROUPS = [
  { name: "Peito", color: "#F472B6" },
  { name: "Costas", color: "#60A5FA" },
  { name: "Ombro", color: "#A78BFA" },
  { name: "Bíceps", color: "#2DD4BF" },
  { name: "Tríceps", color: "#FB923C" },
  { name: "Antebraço", color: "#FACC15" },
  { name: "Quadríceps", color: "#A3E635" },
  { name: "Posterior", color: "#34D399" },
  { name: "Glúteos", color: "#E879F9" },
  { name: "Panturrilha", color: "#22D3EE" },
  { name: "Abdômen", color: "#CBD5E1" },
] as const;

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

/** Cor dos músculos fora do catálogo (exercícios antigos com nome livre). */
export const OTHER_MUSCLE_COLOR = "#8AA99A";

function normalize(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toLowerCase();
}

const GROUP_BY_KEY = new Map<string, MuscleGroup>(
  MUSCLE_GROUPS.map((group) => [normalize(group.name), group]),
);

/** Grupo do catálogo com esse nome, ignorando caixa e acentos. */
export function findMuscleGroup(name: string): MuscleGroup | undefined {
  return GROUP_BY_KEY.get(normalize(name));
}

export function muscleColor(name: string): string {
  return findMuscleGroup(name)?.color ?? OTHER_MUSCLE_COLOR;
}
