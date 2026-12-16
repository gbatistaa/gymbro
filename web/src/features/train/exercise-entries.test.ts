import { describe, expect, it } from "vitest";
import type { PlaylistExercise } from "@/contracts/playlist";
import {
  entryFromPlanItem,
  formatDecimalInput,
  parseDecimal,
  stepEntryValue,
  summarizeEntries,
  validateEntries,
  type ExerciseEntry,
} from "./exercise-entries";

const EXERCISE_ID = "00000000-0000-4000-8000-000000000600";

function entry(overrides: Partial<ExerciseEntry> = {}): ExerciseEntry {
  return {
    key: "row-1",
    exerciseId: EXERCISE_ID,
    exerciseName: "Supino reto",
    muscle: "Peito",
    weightKg: "80",
    sets: "3",
    reps: "10",
    ...overrides,
  };
}

describe("parseDecimal", () => {
  it("reads PT-BR commas and dots", () => {
    expect(parseDecimal("42,5")).toBe(42.5);
    expect(parseDecimal("42.5")).toBe(42.5);
    expect(parseDecimal(" 80 ")).toBe(80);
  });

  it("rejects empty and non-numeric text", () => {
    expect(parseDecimal("")).toBeNull();
    expect(parseDecimal("4a")).toBeNull();
    expect(parseDecimal("1.000,5")).toBeNull();
  });
});

describe("formatDecimalInput", () => {
  it("writes a comma decimal without thousands separator", () => {
    expect(formatDecimalInput(82.5)).toBe("82,5");
    expect(formatDecimalInput(1000)).toBe("1000");
    expect(formatDecimalInput(80)).toBe("80");
  });
});

describe("stepEntryValue", () => {
  it("moves the load by 2.5 kg and snaps to the step", () => {
    expect(stepEntryValue("80", "weightKg", 1)).toBe("82,5");
    expect(stepEntryValue("82,5", "weightKg", -1)).toBe("80");
    expect(stepEntryValue("81", "weightKg", 1)).toBe("82,5");
    expect(stepEntryValue("81", "weightKg", -1)).toBe("80");
  });

  it("moves sets and reps by one", () => {
    expect(stepEntryValue("3", "sets", 1)).toBe("4");
    expect(stepEntryValue("10", "reps", -1)).toBe("9");
  });

  it("stays inside the API limits", () => {
    expect(stepEntryValue("0", "weightKg", -1)).toBe("0");
    expect(stepEntryValue("1000", "weightKg", 1)).toBe("1000");
    expect(stepEntryValue("1", "sets", -1)).toBe("1");
    expect(stepEntryValue("20", "sets", 1)).toBe("20");
    expect(stepEntryValue("100", "reps", 1)).toBe("100");
  });

  it("starts an empty field from its minimum", () => {
    expect(stepEntryValue("", "weightKg", 1)).toBe("2,5");
    expect(stepEntryValue("", "sets", 1)).toBe("2");
  });
});

describe("summarizeEntries", () => {
  it("adds exercises, sets and volume", () => {
    const summary = summarizeEntries([
      entry({ weightKg: "80", sets: "3", reps: "10" }),
      entry({ key: "row-2", weightKg: "42,5", sets: "4", reps: "8" }),
    ]);
    expect(summary).toEqual({ exercises: 2, sets: 7, volumeKg: 2400 + 1360 });
  });

  it("counts bodyweight and invalid rows as zero volume", () => {
    expect(summarizeEntries([entry({ weightKg: "" }), entry({ key: "row-2", sets: "x" })])).toEqual({
      exercises: 2,
      sets: 3,
      volumeKg: 0,
    });
  });
});

describe("validateEntries", () => {
  it("accepts a PT-BR decimal load and keeps the payload numeric", () => {
    const result = validateEntries([entry({ weightKg: "42,5" })]);
    expect(result).toEqual({
      ok: true,
      values: [{ exerciseId: EXERCISE_ID, weightKg: 42.5, sets: 3, reps: 10 }],
    });
  });

  it("treats an empty load as bodyweight", () => {
    const result = validateEntries([entry({ weightKg: "" })]);
    expect(result.ok && result.values[0].weightKg).toBe(0);
  });

  it("reports field errors by row", () => {
    const result = validateEntries([entry({ sets: "0", reps: "abc" })]);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(Object.keys(result.errors["row-1"] ?? {}).sort()).toEqual(["reps", "sets"]);
    }
  });
});

describe("entryFromPlanItem", () => {
  it("writes the planned load with a comma", () => {
    const item: PlaylistExercise = {
      id: "item-1",
      exerciseId: EXERCISE_ID,
      exerciseName: "Supino reto",
      orderIndex: 0,
      targetSets: 4,
      targetRepsMin: 6,
      targetRepsMax: 8,
      restSeconds: 90,
      note: null,
      targetWeightKg: 82.5,
      primaryMuscle: "Peito",
    };
    expect(entryFromPlanItem(item)).toMatchObject({ weightKg: "82,5", sets: "4", reps: "8" });
  });
});
