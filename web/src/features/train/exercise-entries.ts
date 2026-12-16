import { exerciseEntrySchema, type ExerciseEntryInput } from "@/contracts/exercise-entry";
import type { Exercise } from "@/contracts/exercise";
import type { PlaylistExercise } from "@/contracts/playlist";

/** One editable exercise row. Numbers stay as text while the user types. */
export type ExerciseEntry = {
  key: string;
  exerciseId: string;
  exerciseName: string;
  muscle: string | null;
  weightKg: string;
  sets: string;
  reps: string;
};

export type EntryField = "weightKg" | "sets" | "reps";
export type EntryErrors = Partial<Record<EntryField, string>>;
export type EntryErrorMap = Record<string, EntryErrors>;

const ENTRY_FIELDS: readonly EntryField[] = ["weightKg", "sets", "reps"];

/** Passo e limites de cada campo nos botões `-` / `+`; os limites repetem o contrato da API. */
const STEPS: Record<EntryField, { step: number; min: number; max: number }> = {
  weightKg: { step: 2.5, min: 0, max: 1000 },
  sets: { step: 1, min: 1, max: 20 },
  reps: { step: 1, min: 1, max: 100 },
};

export type StepDirection = -1 | 1;

/** Lê número digitado em PT-BR (`42,5`) ou com ponto (`42.5`); `null` se não for um número. */
export function parseDecimal(text: string): number | null {
  const normalized = text.trim().replace(",", ".");
  if (normalized === "" || !/^\d*\.?\d+$|^\d+\.$/.test(normalized)) return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

/** Número pronto para o campo de texto, com vírgula decimal e sem separador de milhar: `82,5`. */
export function formatDecimalInput(value: number): string {
  return String(Math.round(value * 100) / 100).replace(".", ",");
}

/** Próximo valor do campo ao tocar `-` ou `+`, preso aos limites. Campo vazio parte do mínimo. */
export function stepEntryValue(text: string, field: EntryField, direction: StepDirection): string {
  const { step, min, max } = STEPS[field];
  const current = parseDecimal(text);
  const base = current === null ? min : current;
  // a carga volta ao múltiplo do passo: 81 kg com `+` vira 82,5, não 83,5
  const next =
    field === "weightKg"
      ? direction === 1
        ? Math.floor(base / step) * step + step
        : Math.ceil(base / step) * step - step
      : base + direction * step;
  return formatDecimalInput(Math.min(max, Math.max(min, next)));
}

export type EntrySummary = {
  exercises: number;
  sets: number;
  /** Séries × repetições × carga, somando só as linhas com números válidos. */
  volumeKg: number;
};

/** Resumo ao vivo do que está sendo registrado. */
export function summarizeEntries(entries: readonly ExerciseEntry[]): EntrySummary {
  return entries.reduce<EntrySummary>(
    (summary, entry) => {
      const sets = parseDecimal(entry.sets) ?? 0;
      const reps = parseDecimal(entry.reps) ?? 0;
      const weight = parseDecimal(entry.weightKg) ?? 0;
      return {
        exercises: summary.exercises + 1,
        sets: summary.sets + sets,
        volumeKg: summary.volumeKg + sets * reps * weight,
      };
    },
    { exercises: 0, sets: 0, volumeKg: 0 },
  );
}

function isEntryField(value: PropertyKey | undefined): value is EntryField {
  return ENTRY_FIELDS.some((field) => field === value);
}

export function entryFromExercise(exercise: Exercise): ExerciseEntry {
  return {
    key: crypto.randomUUID(),
    exerciseId: exercise.id,
    exerciseName: exercise.name,
    muscle: exercise.primaryMuscle,
    weightKg: "",
    sets: "3",
    reps: "10",
  };
}

export function entryFromPlanItem(item: PlaylistExercise): ExerciseEntry {
  const reps = item.targetRepsMax ?? item.targetRepsMin ?? 10;

  return {
    key: item.id,
    exerciseId: item.exerciseId,
    exerciseName: item.exerciseName,
    muscle: item.primaryMuscle ?? null,
    weightKg: item.targetWeightKg == null ? "" : formatDecimalInput(item.targetWeightKg),
    sets: String(item.targetSets ?? 3),
    reps: String(reps),
  };
}

export type ValidatedEntries =
  | { ok: true; values: ExerciseEntryInput[] }
  | { ok: false; errors: EntryErrorMap };

/** An empty weight means bodyweight (0 kg). */
export function validateEntries(entries: readonly ExerciseEntry[]): ValidatedEntries {
  const values: ExerciseEntryInput[] = [];
  const errors: EntryErrorMap = {};

  for (const entry of entries) {
    const parsed = exerciseEntrySchema.safeParse({
      exerciseId: entry.exerciseId,
      // vírgula decimal (`42,5`) vira ponto antes da coerção; o payload segue numérico
      weightKg: entry.weightKg.trim() === "" ? "0" : entry.weightKg.trim().replace(",", "."),
      sets: entry.sets,
      reps: entry.reps,
    });

    if (parsed.success) {
      values.push(parsed.data);
      continue;
    }

    const entryErrors: EntryErrors = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (isEntryField(field) && entryErrors[field] === undefined) {
        entryErrors[field] = issue.message;
      }
    }
    errors[entry.key] = entryErrors;
  }

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, values };
}

/** Uma mensagem por problema, com o nome do exercício para distinguir linhas com o mesmo erro. */
export function entryErrorMessages(
  entries: readonly ExerciseEntry[],
  errors: EntryErrorMap,
): string[] {
  return entries.flatMap((entry) =>
    Object.values(errors[entry.key] ?? {})
      .filter((message): message is string => message !== undefined)
      .map((message) => `${entry.exerciseName}: ${message}`),
  );
}

/** `4 × 10 · 55 kg`, `3 × 8–12`, `3 × 10`. */
export function formatPrescription(item: PlaylistExercise, formatWeight: (kg: number) => string): string {
  const sets = item.targetSets ?? 3;
  const { targetRepsMin: min, targetRepsMax: max } = item;
  const reps =
    min != null && max != null && min !== max ? `${min}–${max}` : String(max ?? min ?? 10);
  const weight =
    item.targetWeightKg != null && item.targetWeightKg > 0
      ? ` · ${formatWeight(item.targetWeightKg)} kg`
      : "";

  return `${sets} × ${reps}${weight}`;
}
