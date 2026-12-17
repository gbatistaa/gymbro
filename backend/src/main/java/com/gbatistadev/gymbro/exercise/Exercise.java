package com.gbatistadev.gymbro.exercise;

import com.gbatistadev.gymbro.common.BaseEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@Entity
@NoArgsConstructor
@Table(name = "exercises")
public class Exercise extends BaseEntity {
    /** Dono do exercício. Todo exercício é cadastrado pelo usuário; não há catálogo global. */
    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(nullable = false)
    private String name;

    @Column(name = "primary_muscle", nullable = false)
    private String primaryMuscle;

    @Column(name = "secondary_muscle")
    private String secondaryMuscle;

    @Column(length = 500)
    private String description;

    @Column(length = 50)
    private String equipment;

    @Column(name = "increment_kg")
    private Double incrementKg = 2.5;

    @Column(name = "is_archived", nullable = false)
    private Boolean isArchived = false;
}
