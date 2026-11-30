import { describe, expect, it } from "vitest";
import {
  DEFAULT_LIBRARY_FILTERS,
  hasActiveFilters,
  isGroupedByMuscle,
  librarySearchParams,
  optionsWithSelected,
} from "./library-filters";

describe("library filters", () => {
  it("starts without active filters, grouped by muscle", () => {
    expect(hasActiveFilters(DEFAULT_LIBRARY_FILTERS)).toBe(false);
    expect(isGroupedByMuscle(DEFAULT_LIBRARY_FILTERS)).toBe(true);
  });

  it("counts a blank query as no filter", () => {
    expect(hasActiveFilters({ ...DEFAULT_LIBRARY_FILTERS, query: "   " })).toBe(false);
  });

  it("treats any chosen value or a different sort as an active filter", () => {
    expect(hasActiveFilters({ ...DEFAULT_LIBRARY_FILTERS, equipment: "Barra" })).toBe(true);
    expect(hasActiveFilters({ ...DEFAULT_LIBRARY_FILTERS, sort: "-createdAt" })).toBe(true);
    expect(isGroupedByMuscle({ ...DEFAULT_LIBRARY_FILTERS, sort: "name" })).toBe(false);
  });

  it("builds search params leaving empty filters out", () => {
    expect(
      librarySearchParams(
        { query: " supino ", primaryMuscle: "Peito", secondaryMuscle: null, equipment: "Barra", sort: "-name" },
        100,
      ),
    ).toEqual({
      q: "supino",
      muscle: "Peito",
      secondaryMuscle: undefined,
      equipment: "Barra",
      includeArchived: false,
      page: 0,
      size: 100,
      sort: "-name",
    });
  });

  it("keeps the selected option available even when it is missing from the data", () => {
    expect(optionsWithSelected(["Barra"], "Cabo")).toEqual(["Barra", "Cabo"]);
    expect(optionsWithSelected(["Barra"], "Barra")).toEqual(["Barra"]);
    expect(optionsWithSelected(["Barra"], null)).toEqual(["Barra"]);
  });
});
