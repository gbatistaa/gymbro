"use client";

import { Plus, Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { Skeleton } from "@/components/ui/skeleton";
import { exerciseSchema, type Exercise } from "@/contracts/exercise";
import { pageSchema } from "@/contracts/page";
import { MuscleBadge } from "@/features/exercises/muscle-badge";
import { request } from "@/lib/http";
import type { ActionState } from "@/lib/use-async-action";
import { useResource } from "@/lib/use-resource";
import styles from "./plans.module.css";

type ExerciseSearchProps = {
  /** Exercícios já escolhidos; ficam ocultos dos resultados. */
  excludedIds: ReadonlySet<string>;
  /** Exercício sendo adicionado e o estado da requisição, quando assíncrono. */
  action?: { id: string | null; state: ActionState };
  onSelect: (exercise: Exercise) => void;
};

function loadExercises(query: string): Promise<Exercise[]> {
  return request(
    {
      url: "/api/exercises",
      params: {
        q: query || undefined,
        includeArchived: false,
        page: 0,
        size: 30,
        sort: "name",
      },
    },
    pageSchema(exerciseSchema),
  ).then((page) => page.content);
}

/** Busca na biblioteca de exercícios. Novos exercícios são criados na aba Exercícios de Treinar. */
export function ExerciseSearch({ excludedIds, action, onSelect }: ExerciseSearchProps) {
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");

  const results = useResource(`exercise-search:${submittedQuery}`, () =>
    loadExercises(submittedQuery),
  );

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmittedQuery(query.trim());
  }

  const isAdding = action?.state === "pending" || action?.state === "success";
  const visible = (results.data ?? []).filter((exercise) => !excludedIds.has(exercise.id));

  return (
    <div className={styles.search}>
      <form className={styles.searchForm} role="search" onSubmit={handleSearch} noValidate>
        <Field
          id="exercise-search"
          label="Buscar exercício"
          type="search"
          placeholder="Ex.: supino reto, agachamento"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Button type="submit" variant="secondary">
          <Search size={16} aria-hidden="true" />
          Buscar
        </Button>
      </form>

      {results.isLoading ? (
        <Skeleton lines={3} label="Buscando exercícios…" />
      ) : results.error ? (
        <Notice>{results.error}</Notice>
      ) : visible.length === 0 ? (
        <p className={styles.emptyHint}>
          Nenhum exercício encontrado. Para cadastrar um novo, use a aba Exercícios em Treinar.
        </p>
      ) : (
        <ul className={styles.resultList}>
          {visible.map((exercise) => (
            <li key={exercise.id} className={styles.resultRow}>
              <span className={styles.resultInfo}>
                <span className={styles.resultName}>{exercise.name}</span>
                <MuscleBadge muscle={exercise.primaryMuscle} />
              </span>
              <Button
                variant="secondary"
                aria-label={`Adicionar ${exercise.name}`}
                action={
                  action && {
                    state: action.id === exercise.id ? action.state : "idle",
                    pendingLabel: "Adicionando",
                    successLabel: "Adicionado",
                  }
                }
                disabled={isAdding && action?.id !== exercise.id}
                onClick={() => onSelect(exercise)}
              >
                <Plus size={15} strokeWidth={2} aria-hidden="true" />
                Adicionar
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
