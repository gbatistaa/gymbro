/**
 * Cor viva e determinística a partir de uma string. O hash escolhe matiz e saturação dentro de uma
 * faixa que não produz tons mortos, e a luminosidade é a maior que ainda dá contraste AA com texto
 * branco por cima.
 */

/** Faixa de matizes permitida, em graus. De 25° a 135° ficam os marrons e olivas, que saem paia. */
const HUE_START = 135;
const HUE_SPAN = 250;
const SATURATION_MIN = 0.78;
const SATURATION_SPAN = 0.16;
const LIGHTNESS_MAX = 0.56;
const MIN_CONTRAST_WITH_WHITE = 4.5;

type Rgb = readonly [red: number, green: number, blue: number];

/** FNV-1a de 32 bits com o finalizador do MurmurHash3, para nomes parecidos caírem longe. */
function hashString(text: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index++) {
    hash = Math.imul(hash ^ text.charCodeAt(index), 0x01000193);
  }
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
  return (hash ^ (hash >>> 16)) >>> 0;
}

function hslToRgb(hue: number, saturation: number, lightness: number): Rgb {
  const amplitude = saturation * Math.min(lightness, 1 - lightness);
  const channel = (offset: number): number => {
    const k = (offset + hue / 30) % 12;
    return Math.round(255 * (lightness - amplitude * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return [channel(0), channel(8), channel(4)];
}

function contrastWithWhite(rgb: Rgb): number {
  const [red, green, blue] = rgb.map((value) => {
    const unit = value / 255;
    return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
  });
  return 1.05 / (0.2126 * red + 0.7152 * green + 0.0722 * blue + 0.05);
}

function toHex(rgb: Rgb): string {
  return `#${rgb.map((value) => value.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

export function vividColor(text: string): string {
  const hash = hashString(text);
  const hue = (HUE_START + ((hash & 0xffff) / 0x10000) * HUE_SPAN) % 360;
  const saturation = SATURATION_MIN + ((hash >>> 16) / 0x10000) * SATURATION_SPAN;

  let lightness = LIGHTNESS_MAX;
  let rgb = hslToRgb(hue, saturation, lightness);
  while (contrastWithWhite(rgb) < MIN_CONTRAST_WITH_WHITE) {
    lightness -= 0.005;
    rgb = hslToRgb(hue, saturation, lightness);
  }
  return toHex(rgb);
}
