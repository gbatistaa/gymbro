/**
 * Famílias biomecânicas: a cor indica o padrão de movimento, não o músculo. Quatro tons técnicos
 * contidos, distantes do acento (`#FF5500`), do erro e do azul de link para não competir com estados.
 */
export const MUSCLE_FAMILIES = {
  push: { label: "Empurrar", color: "#C98A4B" },
  pull: { label: "Puxar", color: "#6F93C0" },
  legs: { label: "Inferiores", color: "#C4685C" },
  core: { label: "Core e outros", color: "#9494A1" },
} as const;

export type MuscleFamily = keyof typeof MUSCLE_FAMILIES;

/**
 * Grupos musculares fixos do app. A cor vem da família do grupo e identifica o padrão de movimento
 * em toda a interface (lista de exercícios, fichas e busca); o nome sempre a acompanha, para que a
 * informação não dependa só da cor.
 */
export const MUSCLE_GROUPS = [
  { name: "Peito", family: "push", color: MUSCLE_FAMILIES.push.color },
  { name: "Costas", family: "pull", color: MUSCLE_FAMILIES.pull.color },
  { name: "Ombro", family: "push", color: MUSCLE_FAMILIES.push.color },
  { name: "Bíceps", family: "pull", color: MUSCLE_FAMILIES.pull.color },
  { name: "Tríceps", family: "push", color: MUSCLE_FAMILIES.push.color },
  { name: "Antebraço", family: "pull", color: MUSCLE_FAMILIES.pull.color },
  { name: "Quadríceps", family: "legs", color: MUSCLE_FAMILIES.legs.color },
  { name: "Posterior", family: "legs", color: MUSCLE_FAMILIES.legs.color },
  { name: "Glúteos", family: "legs", color: MUSCLE_FAMILIES.legs.color },
  { name: "Panturrilha", family: "legs", color: MUSCLE_FAMILIES.legs.color },
  { name: "Abdômen", family: "core", color: MUSCLE_FAMILIES.core.color },
] as const satisfies readonly { name: string; family: MuscleFamily; color: string }[];

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

/** Cor dos músculos fora do catálogo (exercícios antigos com nome livre): família core/outros. */
export const OTHER_MUSCLE_COLOR = MUSCLE_FAMILIES.core.color;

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
