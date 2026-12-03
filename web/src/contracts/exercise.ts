import { z } from "zod";
import { isoDateTime } from "./primitives";

export const exerciseSchema = z.object({
  id: z.uuid(),
  createdAt: isoDateTime,
  updatedAt: isoDateTime.nullish(),
  name: z.string(),
  primaryMuscle: z.string(),
  secondaryMuscle: z.string().nullish(),
  description: z.string().nullish(),
  equipment: z.string().nullish(),
  incrementKg: z.number().nullish(),
  isArchived: z.boolean(),
  /** `true` para exercício criado pelo usuário (editável); `false` para o catálogo global. */
  isCustom: z.boolean(),
});

/** Formulário de exercício (criar e editar). */
export const exerciseFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Use ao menos 3 caracteres no nome do exercício.")
      .max(225, "Use no máximo 225 caracteres no nome do exercício."),
    primaryMuscle: z.string().min(1, "Escolha o músculo primário."),
    secondaryMuscle: z.string().nullable(),
    equipment: z.string().trim().max(50, "Use no máximo 50 caracteres no aparelho.").nullable(),
    description: z.string().trim().max(500, "Use no máximo 500 caracteres na descrição."),
  })
  .refine((form) => form.secondaryMuscle !== form.primaryMuscle, {
    path: ["secondaryMuscle"],
    message: "O músculo secundário deve ser diferente do primário.",
  });

/** Valores existentes na biblioteca do usuário, para montar os filtros (`GET /api/exercises/filters`). */
export const exerciseFiltersSchema = z.object({
  primaryMuscles: z.array(z.string()),
  secondaryMuscles: z.array(z.string()),
  equipment: z.array(z.string()),
});

/**
 * Resposta de `DELETE /api/exercises/{id}`: apagado de vez, ou arquivado por já estar em fichas
 * ou no histórico (que continuam intactos).
 */
export const exerciseRemovalSchema = z.object({
  outcome: z.enum(["DELETED", "ARCHIVED"]),
});

/** Ordenações aceitas pelo backend em `sort` (`-` = decrescente). */
export const exerciseSortSchema = z.enum(["primaryMuscle", "name", "-name", "-createdAt", "createdAt"]);

export type Exercise = z.infer<typeof exerciseSchema>;
export type ExerciseFormInput = z.infer<typeof exerciseFormSchema>;
export type ExerciseFilterOptions = z.infer<typeof exerciseFiltersSchema>;
export type ExerciseRemoval = z.infer<typeof exerciseRemovalSchema>;
export type ExerciseSort = z.infer<typeof exerciseSortSchema>;
