import { describe, expect, it } from "vitest";
import {
  MUSCLE_FAMILIES,
  MUSCLE_GROUPS,
  OTHER_MUSCLE_COLOR,
  findMuscleGroup,
  muscleColor,
} from "./muscle-groups";

describe("muscle groups", () => {
  it("gives every biomechanical family a distinct hex color", () => {
    const colors = Object.values(MUSCLE_FAMILIES).map((family) => family.color);
    expect(colors).toHaveLength(4);
    expect(new Set(colors).size).toBe(colors.length);
    for (const color of colors) {
      expect(color).toMatch(/^#[0-9A-F]{6}$/);
    }
  });

  it("colors every group with the color of its family", () => {
    for (const group of MUSCLE_GROUPS) {
      expect(group.color).toBe(MUSCLE_FAMILIES[group.family].color);
    }
  });

  it("groups muscles by movement pattern", () => {
    expect(findMuscleGroup("Peito")?.family).toBe("push");
    expect(findMuscleGroup("Costas")?.family).toBe("pull");
    expect(findMuscleGroup("Quadríceps")?.family).toBe("legs");
    expect(findMuscleGroup("Abdômen")?.family).toBe("core");
  });

  it("matches names ignoring case and accents", () => {
    expect(findMuscleGroup("biceps")?.name).toBe("Bíceps");
    expect(findMuscleGroup(" ABDOMEN ")?.name).toBe("Abdômen");
    expect(muscleColor("peito")).toBe("#C98A4B");
  });

  it("falls back to the core family color for muscles outside the catalog", () => {
    expect(findMuscleGroup("Adutores")).toBeUndefined();
    expect(muscleColor("Adutores")).toBe(OTHER_MUSCLE_COLOR);
    expect(OTHER_MUSCLE_COLOR).toBe(MUSCLE_FAMILIES.core.color);
  });
});
