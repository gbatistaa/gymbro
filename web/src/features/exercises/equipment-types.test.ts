import { describe, expect, it } from "vitest";
import { EQUIPMENT_TYPES, equipmentChoices } from "./equipment-types";

describe("equipmentChoices", () => {
  it("returns the suggested types when there is no current value", () => {
    expect(equipmentChoices(null)).toEqual([...EQUIPMENT_TYPES]);
  });

  it("does not repeat a current value that is already suggested, ignoring case", () => {
    expect(equipmentChoices("máquina")).toEqual([...EQUIPMENT_TYPES]);
  });

  it("keeps a current value that is outside the suggestions", () => {
    expect(equipmentChoices("Polia dupla")).toEqual([...EQUIPMENT_TYPES, "Polia dupla"]);
  });
});
