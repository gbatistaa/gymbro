import type { ExerciseSort } from "@/contracts/exercise";

/** Filtros da aba Exercícios; `null` significa "todos". */
export type LibraryFilters = {
  query: string;
  primaryMuscle: string | null;
  secondaryMuscle: string | null;
  equipment: string | null;
  sort: ExerciseSort;
};

export const DEFAULT_LIBRARY_FILTERS: LibraryFilters = {
  query: "",
  primaryMuscle: null,
  secondaryMuscle: null,
  equipment: null,
  sort: "primaryMuscle",
};

export const SORT_OPTIONS: readonly { value: ExerciseSort; label: string }[] = [
  { value: "primaryMuscle", label: "Grupo muscular" },
  { value: "name", label: "Nome (A–Z)" },
  { value: "-name", label: "Nome (Z–A)" },
  { value: "-createdAt", label: "Mais recentes" },
  { value: "createdAt", label: "Mais antigos" },
];

/** Agrupar por músculo só faz sentido quando a lista está ordenada por grupo muscular. */
export function isGroupedByMuscle(filters: LibraryFilters): boolean {
  return filters.sort === "primaryMuscle";
}

export function hasActiveFilters(filters: LibraryFilters): boolean {
  return (
    filters.query.trim() !== "" ||
    filters.primaryMuscle !== null ||
    filters.secondaryMuscle !== null ||
    filters.equipment !== null ||
    filters.sort !== DEFAULT_LIBRARY_FILTERS.sort
  );
}

/** Parâmetros de `GET /api/exercises`; filtros vazios ficam de fora. */
export function librarySearchParams(filters: LibraryFilters, size: number) {
  return {
    q: filters.query.trim() || undefined,
    muscle: filters.primaryMuscle ?? undefined,
    secondaryMuscle: filters.secondaryMuscle ?? undefined,
    equipment: filters.equipment ?? undefined,
    includeArchived: false,
    page: 0,
    size,
    sort: filters.sort,
  };
}

/** Opções de um filtro, garantindo que o valor escolhido continue na lista mesmo se sumir dos dados. */
export function optionsWithSelected(options: readonly string[], selected: string | null): string[] {
  return selected && !options.includes(selected) ? [...options, selected] : [...options];
}

/** Chave estável do pedido para o `useResource`. */
export function libraryKey(filters: LibraryFilters): string {
  return JSON.stringify(librarySearchParams(filters, 0));
}
