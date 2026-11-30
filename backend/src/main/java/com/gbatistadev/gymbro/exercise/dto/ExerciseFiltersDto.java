package com.gbatistadev.gymbro.exercise.dto;

import java.util.List;

/** Valores distintos que existem na biblioteca visível ao usuário, para montar os filtros. */
public record ExerciseFiltersDto(
    List<String> primaryMuscles,
    List<String> secondaryMuscles,
    List<String> equipment
) {}
