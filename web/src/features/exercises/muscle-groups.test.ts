import { describe, expect, it } from "vitest";
import { MUSCLE_GROUPS, findMuscleGroup, muscleColor } from "./muscle-groups";

describe("muscle groups", () => {
  it("gives every catalog group its own color", () => {
    const colors = MUSCLE_GROUPS.map((group) => group.color);
    expect(new Set(colors).size).toBe(colors.length);
  });

  it("matches names ignoring case and accents", () => {
    expect(findMuscleGroup("biceps")?.name).toBe("Bíceps");
    expect(findMuscleGroup(" ABDOMEN ")?.name).toBe("Abdômen");
    expect(muscleColor("peito")).toBe(muscleColor(" PEITO "));
    expect(muscleColor("Bíceps")).toBe(muscleColor("biceps"));
  });

  it("colors muscles outside the catalog from their own name", () => {
    expect(findMuscleGroup("Adutores")).toBeUndefined();
    expect(muscleColor("Adutores")).toMatch(/^#[0-9A-F]{6}$/);
    expect(muscleColor("Adutores")).not.toBe(muscleColor("Trapézio"));
  });
});
