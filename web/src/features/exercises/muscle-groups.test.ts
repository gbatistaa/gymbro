import { describe, expect, it } from "vitest";
import { MUSCLE_GROUPS, OTHER_MUSCLE_COLOR, findMuscleGroup, muscleColor } from "./muscle-groups";

describe("muscle groups", () => {
  it("gives every group a distinct hex color", () => {
    const colors = MUSCLE_GROUPS.map((group) => group.color);
    expect(new Set(colors).size).toBe(colors.length);
    for (const color of colors) {
      expect(color).toMatch(/^#[0-9A-F]{6}$/);
    }
  });

  it("matches names ignoring case and accents", () => {
    expect(findMuscleGroup("biceps")?.name).toBe("Bíceps");
    expect(findMuscleGroup(" ABDOMEN ")?.name).toBe("Abdômen");
    expect(muscleColor("peito")).toBe("#F472B6");
  });

  it("falls back to a neutral color for muscles outside the catalog", () => {
    expect(findMuscleGroup("Quadríceps")).toBeUndefined();
    expect(muscleColor("Quadríceps")).toBe(OTHER_MUSCLE_COLOR);
  });
});
