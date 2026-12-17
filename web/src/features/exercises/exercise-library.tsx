"use client";

import { Dumbbell, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { ListToolbar } from "@/components/ui/list-toolbar";
import { Skeleton } from "@/components/ui/skeleton";
import { exerciseFiltersSchema, exerciseSchema, type Exercise } from "@/contracts/exercise";
import { pageSchema, type Page } from "@/contracts/page";
import { formatCount } from "@/lib/format";
import { request } from "@/lib/http";
import { notifySuccess } from "@/lib/notify";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { useResource } from "@/lib/use-resource";
import { DeleteExerciseDialog } from "./delete-exercise-dialog";
import { ExerciseFormModal } from "./exercise-form-modal";
import { ExerciseResults } from "./exercise-sections";
import { LibraryFilterBar } from "./library-filter-bar";
import {
  DEFAULT_LIBRARY_FILTERS,
  hasActiveFilters,
  isGroupedByMuscle,
  libraryKey,
  librarySearchParams,
  type LibraryFilters,
} from "./library-filters";
import styles from "./exercises.module.css";

/** Maior página aceita pelo backend; a biblioteca de um usuário cabe nela. */
const LIBRARY_SIZE = 100;
const SEARCH_DELAY_MS = 300;

/** Formulário aberto: criação, ou edição de um exercício. */
type FormTarget = { mode: "create" } | { mode: "edit"; exercise: Exercise };

function loadLibrary(filters: LibraryFilters): Promise<Page<Exercise>> {
  return request(
    { url: "/api/exercises", params: librarySearchParams(filters, LIBRARY_SIZE) },
    pageSchema(exerciseSchema),
  );
}

function loadFilterOptions() {
  return request({ url: "/api/exercises/filters" }, exerciseFiltersSchema);
}

function librarySummary(page: Page<Exercise> | null): string {
  if (!page) return "Sua biblioteca de exercícios";
  const total = page.totalElements;
  return `${formatCount(total)} ${total === 1 ? "exercício" : "exercícios"}`;
}

/** Biblioteca de exercícios da tela Treinar: filtros, criação, edição e exclusão. */
export function ExerciseLibrary() {
  const [filters, setFilters] = useState<LibraryFilters>(DEFAULT_LIBRARY_FILTERS);
  const [formTarget, setFormTarget] = useState<FormTarget | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Exercise | null>(null);
  // só a busca digitada espera o usuário parar; selects aplicam na hora
  const debouncedQuery = useDebouncedValue(filters.query, SEARCH_DELAY_MS);
  const searched: LibraryFilters = { ...filters, query: debouncedQuery };

  const library = useResource(`exercise-library:${libraryKey(searched)}`, () => loadLibrary(searched));
  const filterOptions = useResource("exercise-filter-options", loadFilterOptions);

  // mantém o resultado anterior na tela enquanto a nova busca carrega, sem piscar o esqueleto
  const page = library.data ?? library.lastData;

  function refresh() {
    library.reload();
    filterOptions.reload();
  }

  function handleSaved(exercise: Exercise) {
    const wasEditing = formTarget?.mode === "edit";
    setFormTarget(null);
    notifySuccess(
      wasEditing ? `"${exercise.name}" atualizado.` : `"${exercise.name}" adicionado à sua biblioteca.`,
    );
    refresh();
  }

  const createButton = (
    <Button onClick={() => setFormTarget({ mode: "create" })}>
      <Plus size={16} strokeWidth={2} aria-hidden="true" />
      Novo exercício
    </Button>
  );

  return (
    <section className={styles.library} aria-label="Exercícios">
      <ListToolbar summary={librarySummary(page)} action={createButton} />

      <LibraryFilterBar
        filters={filters}
        options={filterOptions.data ?? filterOptions.lastData}
        onChange={setFilters}
      />

      {library.error ? (
        <ErrorState message={library.error} onRetry={library.reload} />
      ) : !page ? (
        <Skeleton lines={5} label="Carregando exercícios…" />
      ) : page.content.length === 0 ? (
        <EmptyState
          icon={Dumbbell}
          title={hasActiveFilters(searched) ? "Nenhum exercício encontrado" : "Nenhum exercício ainda"}
          description={
            hasActiveFilters(searched)
              ? "Mude a busca ou os filtros, ou crie um exercício novo."
              : "Crie seus exercícios com músculos, aparelho e descrição."
          }
          action={createButton}
        />
      ) : (
        <div className={styles.results} aria-busy={library.isLoading}>
          <ExerciseResults
            exercises={page.content}
            grouped={isGroupedByMuscle(searched)}
            onEdit={(exercise) => setFormTarget({ mode: "edit", exercise })}
            onDelete={setDeleteTarget}
          />
          {page.totalElements > page.content.length ? (
            <p className={styles.truncatedHint}>
              Mostrando {formatCount(page.content.length)} de {formatCount(page.totalElements)}.
              Refine a busca para ver os demais.
            </p>
          ) : null}
        </div>
      )}

      {formTarget ? (
        <ExerciseFormModal
          exercise={formTarget.mode === "edit" ? formTarget.exercise : undefined}
          onSaved={handleSaved}
          onClose={() => setFormTarget(null)}
        />
      ) : null}

      {deleteTarget ? (
        <DeleteExerciseDialog
          exercise={deleteTarget}
          onDeleted={() => {
            setDeleteTarget(null);
            refresh();
          }}
          onCancel={() => setDeleteTarget(null)}
        />
      ) : null}
    </section>
  );
}
