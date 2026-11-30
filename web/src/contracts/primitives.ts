import { z } from "zod";

/**
 * Data e hora no contrato da API. O backend serializa `Instant` em UTC com offset; qualquer
 * variação (por exemplo, sem fuso) é erro de contrato, não valor aceitável.
 */
export const isoDateTime = z.iso.datetime({ offset: true });

/** Cor em hexadecimal `#RRGGBB`, o único formato que o backend aceita. */
export const hexColor = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, "Use uma cor em hexadecimal, como #4ADE80.");
