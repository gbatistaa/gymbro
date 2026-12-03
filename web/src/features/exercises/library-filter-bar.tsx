"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { SelectField } from "@/components/ui/select-field";
import { exerciseSortSchema, type ExerciseFilterOptions } from "@/contracts/exercise";
import {
  DEFAULT_LIBRARY_FILTERS,
  SORT_OPTIONS,
  hasActiveFilters,
  optionsWithSelected,
  type LibraryFilters,
} from "./library-filters";
import styles from "./exercises.module.css";

type LibraryFilterBarProps = {
  filters: LibraryFilters;
  /** Valores existentes na biblioteca; `null` enquanto carregam. */
  options: ExerciseFilterOptions | null;
  onChange: (next: LibraryFilters) => void;
};

/** Busca, filtros por músculo e aparelho, e ordenação da biblioteca de exercícios. */
export function LibraryFilterBar({ filters, options, onChange }: LibraryFilterBarProps) {
  function update(patch: Partial<LibraryFilters>) {
    onChange({ ...filters, ...patch });
  }

  return (
    <div className={styles.filters}>
      <Field
        id="exercise-library-search"
        label="Buscar exercício"
        type="search"
        placeholder="Ex.: supino, agachamento"
        value={filters.query}
        onChange={(event) => update({ query: event.target.value })}
      />

      <div className={styles.filterGrid}>
        <ValueFilter
          id="filter-primary"
          label="Músculo primário"
          values={options?.primaryMuscles ?? []}
          selected={filters.primaryMuscle}
          onSelect={(primaryMuscle) => update({ primaryMuscle })}
        />
        <ValueFilter
          id="filter-secondary"
          label="Músculo secundário"
          values={options?.secondaryMuscles ?? []}
          selected={filters.secondaryMuscle}
          onSelect={(secondaryMuscle) => update({ secondaryMuscle })}
        />
        <ValueFilter
          id="filter-equipment"
          label="Aparelho"
          values={options?.equipment ?? []}
          selected={filters.equipment}
          onSelect={(equipment) => update({ equipment })}
        />
        <SelectField
          id="filter-sort"
          label="Ordenar por"
          value={filters.sort}
          onChange={(event) => {
            const sort = exerciseSortSchema.safeParse(event.target.value);
            if (sort.success) update({ sort: sort.data });
          }}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
      </div>

      {hasActiveFilters(filters) ? (
        <Button
          variant="ghost"
          size="sm"
          className={styles.clearFilters}
          onClick={() => onChange(DEFAULT_LIBRARY_FILTERS)}
        >
          <X size={14} aria-hidden="true" />
          Limpar filtros
        </Button>
      ) : null}
    </div>
  );
}

type ValueFilterProps = {
  id: string;
  label: string;
  values: readonly string[];
  selected: string | null;
  onSelect: (value: string | null) => void;
};

/** Seletor "Todos" + valores existentes; o vazio volta a não filtrar. */
function ValueFilter({ id, label, values, selected, onSelect }: ValueFilterProps) {
  return (
    <SelectField
      id={id}
      label={label}
      value={selected ?? ""}
      onChange={(event) => onSelect(event.target.value || null)}
    >
      <option value="">Todos</option>
      {optionsWithSelected(values, selected).map((value) => (
        <option key={value} value={value}>
          {value}
        </option>
      ))}
    </SelectField>
  );
}
