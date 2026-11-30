package com.gbatistadev.gymbro.exercise.dto;

/** O que aconteceu com um exercício pedido para exclusão. */
public enum ExerciseRemoval {
    /** Não era usado em nenhuma ficha nem no histórico: foi apagado de vez. */
    DELETED,
    /** Já aparece em fichas ou treinos registrados: some da biblioteca, mas o histórico continua. */
    ARCHIVED
}
