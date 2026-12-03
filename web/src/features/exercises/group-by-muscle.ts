import type { Exercise } from "@/contracts/exercise";
import { MUSCLE_GROUPS, OTHER_MUSCLE_COLOR, findMuscleGroup } from "./muscle-groups";

export type MuscleSection = {
  muscle: string;
  color: string;
  exercises: Exercise[];
};

/**
 * Separa os exercícios pelo músculo primário: primeiro os grupos do catálogo, na ordem fixa, e
 * depois os músculos fora dele, em ordem alfabética. Grupos sem exercício não aparecem.
 */
export function groupByMuscle(exercises: readonly Exercise[]): MuscleSection[] {
  const byMuscle = new Map<string, MuscleSection>();

  for (const exercise of exercises) {
    const group = findMuscleGroup(exercise.primaryMuscle);
    const muscle = group?.name ?? exercise.primaryMuscle.trim();
    const section = byMuscle.get(muscle) ?? {
      muscle,
      color: group?.color ?? OTHER_MUSCLE_COLOR,
      exercises: [],
    };
    section.exercises.push(exercise);
    byMuscle.set(muscle, section);
  }

  const catalogOrder = new Map<string, number>(
    MUSCLE_GROUPS.map((group, index) => [group.name, index]),
  );
  const rank = (muscle: string) => catalogOrder.get(muscle) ?? MUSCLE_GROUPS.length;

  return [...byMuscle.values()].sort(
    (left, right) =>
      rank(left.muscle) - rank(right.muscle) || left.muscle.localeCompare(right.muscle, "pt-BR"),
  );
}
