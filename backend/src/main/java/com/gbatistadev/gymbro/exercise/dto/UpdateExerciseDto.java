package com.gbatistadev.gymbro.exercise.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.gbatistadev.gymbro.exercise.Exercise;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.io.Serializable;

/**
 * Substitui os dados de um exercício próprio. {@code incrementKg} ausente mantém o valor atual;
 * os demais campos ausentes ficam vazios.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record UpdateExerciseDto(
    @NotBlank(message = "Informe o nome do exercício.")
    @Size(min = 3, max = 225, message = "O nome do exercício deve ter entre 3 e 225 caracteres.")
    String name,

    @NotBlank(message = "Escolha o músculo primário.")
    @Size(max = 100, message = "O músculo primário deve ter no máximo 100 caracteres.")
    String primaryMuscle,

    @Size(max = 100, message = "O músculo secundário deve ter no máximo 100 caracteres.")
    String secondaryMuscle,

    @Size(max = 500, message = "A descrição deve ter no máximo 500 caracteres.")
    String description,

    @Size(max = 50, message = "O aparelho deve ter no máximo 50 caracteres.")
    String equipment,

    @DecimalMin(value = "0.0", message = "O incremento de carga não pode ser negativo.")
    Double incrementKg
) implements Serializable {}
