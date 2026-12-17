import { describe, expect, it } from "vitest";
import type { Exercise } from "@/contracts/exercise";
import { groupByMuscle } from "./group-by-muscle";
import { muscleColor } from "./muscle-groups";

function exercise(name: string, primaryMuscle: string): Exercise {
  return {
    id: crypto.randomUUID(),
    createdAt: "2026-11-30T12:00:00Z",
    name,
    primaryMuscle,
    isArchived: false,
  };
}

describe("groupByMuscle", () => {
  it("follows the catalog order and puts unknown muscles last", () => {
    const sections = groupByMuscle([
      exercise("Rosca direta", "Bíceps"),
      exercise("Agachamento hack", "Adutores"),
      exercise("Supino reto", "Peito"),
      exercise("Crucifixo", "peito"),
    ]);

    expect(sections.map((section) => section.muscle)).toEqual(["Peito", "Bíceps", "Adutores"]);
    expect(sections[0].exercises.map((item) => item.name)).toEqual(["Supino reto", "Crucifixo"]);
    expect(sections[0].color).toBe(muscleColor("Peito"));
  });

  it("returns no sections for an empty list", () => {
    expect(groupByMuscle([])).toEqual([]);
  });
});
