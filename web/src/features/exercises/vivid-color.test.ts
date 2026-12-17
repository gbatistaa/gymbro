import { describe, expect, it } from "vitest";
import { vividColor } from "./vivid-color";

type ColorStats = { hue: number; saturation: number; contrastWithWhite: number };

function statsOf(hex: string): ColorStats {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const sector = max === r ? ((g - b) / delta + 6) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  const [lr, lg, lb] = [r, g, b].map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return {
    hue: sector * 60,
    saturation: delta / (1 - Math.abs(max + min - 1)),
    contrastWithWhite: 1.05 / (0.2126 * lr + 0.7152 * lg + 0.0722 * lb + 0.05),
  };
}

const names = Array.from({ length: 5000 }, (_, index) => `musculo-${index}`);

describe("vividColor", () => {
  it("is deterministic", () => {
    expect(vividColor("peito")).toBe(vividColor("peito"));
  });

  it("returns a six-digit hex color", () => {
    for (const name of names) expect(vividColor(name)).toMatch(/^#[0-9A-F]{6}$/);
  });

  it("never produces a washed out color", () => {
    for (const name of names) expect(statsOf(vividColor(name)).saturation).toBeGreaterThan(0.75);
  });

  it("never produces a brown or olive hue", () => {
    for (const name of names) {
      const { hue } = statsOf(vividColor(name));
      expect(hue > 27 && hue < 133, `${name}: ${hue}`).toBe(false);
    }
  });

  it("always keeps white text readable", () => {
    for (const name of names) expect(statsOf(vividColor(name)).contrastWithWhite).toBeGreaterThanOrEqual(4.5);
  });
});
