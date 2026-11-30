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
});

/** Formulário "Novo exercício": nome, músculos principal e secundário e uma descrição opcional. */
export const exerciseFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Use ao menos 3 caracteres no nome do exercício.")
      .max(225, "Use no máximo 225 caracteres no nome do exercício."),
    primaryMuscle: z.string().min(1, "Escolha o músculo primário."),
    secondaryMuscle: z.string().nullable(),
    description: z.string().trim().max(500, "Use no máximo 500 caracteres na descrição."),
  })
  .refine((form) => form.secondaryMuscle !== form.primaryMuscle, {
    path: ["secondaryMuscle"],
    message: "O músculo secundário deve ser diferente do primário.",
  });

export type Exercise = z.infer<typeof exerciseSchema>;
export type ExerciseFormInput = z.infer<typeof exerciseFormSchema>;
