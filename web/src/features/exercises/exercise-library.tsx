"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Field } from "@/components/ui/field";
import { ListToolbar } from "@/components/ui/list-toolbar";
import { PrimaryButton } from "@/components/ui/primary-button";
import { Skeleton } from "@/components/ui/skeleton";
import { exerciseSchema, type Exercise } from "@/contracts/exercise";
import { pageSchema, type Page } from "@/contracts/page";
import { formatCount } from "@/lib/format";
import { request } from "@/lib/http";
import { notifySuccess } from "@/lib/notify";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { useResource } from "@/lib/use-resource";
import { CreateExerciseModal } from "./create-exercise-modal";
import { ExerciseSections } from "./exercise-sections";
import { MusclePicker } from "./muscle-picker";
import styles from "./exercises.module.css";

/** Maior página aceita pelo backend; a biblioteca de um usuário cabe nela. */
const LIBRARY_SIZE = 100;
const SEARCH_DELAY_MS = 300;

function loadLibrary(query: string, muscle: string | null): Promise<Page<Exercise>> {
  return request(
    {
      url: "/api/exercises",
      params: {
        q: query || undefined,
        muscle: muscle ?? undefined,
        includeArchived: false,
        page: 0,
        size: LIBRARY_SIZE,
        sort: "name",
      },
    },
    pageSchema(exerciseSchema),
  );
}

function librarySummary(page: Page<Exercise> | null): string {
  if (!page) return "Sua biblioteca de exercícios";
  const total = page.totalElements;
  return `${formatCount(total)} ${total === 1 ? "exercício" : "exercícios"}`;
}

/** Biblioteca de exercícios da tela Treinar, separada por grupo muscular. */
export function ExerciseLibrary() {
  const [query, setQuery] = useState("");
  const [muscle, setMuscle] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const searchedQuery = useDebouncedValue(query.trim(), SEARCH_DELAY_MS);

  const library = useResource(`exercise-library:${searchedQuery}:${muscle ?? ""}`, () =>
    loadLibrary(searchedQuery, muscle),
  );

  // mantém o resultado anterior na tela enquanto a nova busca carrega, sem piscar o esqueleto
  const page = library.data ?? library.lastData;
  const isFiltered = searchedQuery !== "" || muscle !== null;

  function handleCreated(exercise: Exercise) {
    setIsCreating(false);
    notifySuccess(`"${exercise.name}" adicionado à sua biblioteca.`);
    library.reload();
  }

  const createButton = (
    <PrimaryButton icon={<Plus size={16} strokeWidth={2} />} onClick={() => setIsCreating(true)}>
      Novo exercício
    </PrimaryButton>
  );

  return (
    <section className={styles.library} aria-label="Exercícios">
      <ListToolbar summary={librarySummary(page)} action={createButton} />

      <div className={styles.filters}>
        <Field
          id="exercise-library-search"
          label="Buscar exercício"
          type="search"
          placeholder="Ex.: supino, agachamento"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <MusclePicker
          legend="Grupo muscular"
          noneLabel="Todos"
          value={muscle}
          onChange={setMuscle}
        />
      </div>

      {library.error ? (
        <ErrorState message={library.error} onRetry={library.reload} />
      ) : !page ? (
        <Skeleton lines={5} label="Carregando exercícios…" />
      ) : page.content.length === 0 ? (
        <EmptyState
          title={isFiltered ? "Nenhum exercício encontrado" : "Nenhum exercício ainda"}
          description={
            isFiltered
              ? "Mude a busca ou o grupo muscular, ou crie um exercício novo."
              : "Crie seus exercícios com músculo primário, secundário e descrição."
          }
          action={createButton}
        />
      ) : (
        <div className={styles.results} aria-busy={library.isLoading}>
          <ExerciseSections exercises={page.content} />
          {page.totalElements > page.content.length ? (
            <p className={styles.truncatedHint}>
              Mostrando {formatCount(page.content.length)} de {formatCount(page.totalElements)}.
              Refine a busca para ver os demais.
            </p>
          ) : null}
        </div>
      )}

      {isCreating ? (
        <CreateExerciseModal onCreated={handleCreated} onClose={() => setIsCreating(false)} />
      ) : null}
    </section>
  );
}
