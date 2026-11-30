package com.gbatistadev.gymbro.exercise;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ExerciseRepository extends JpaRepository<Exercise, UUID>, JpaSpecificationExecutor<Exercise> {

	@Query("""
		SELECT e FROM Exercise e
		WHERE e.id = :id AND (e.userId IS NULL OR e.userId = :userId)
	""")
	Optional<Exercise> findByIdForUser(@Param("id") UUID id, @Param("userId") UUID userId);

	/** Filtros vazios ({@code ''}) não restringem; os demais comparam sem diferenciar caixa. */
	@Query("""
		SELECT e FROM Exercise e
		WHERE (e.userId IS NULL OR e.userId = :userId)
		  AND (:includeArchived = true OR e.isArchived = false)
		  AND (:q = '' OR LOWER(e.name) LIKE LOWER(CONCAT('%', :q, '%')))
		  AND (:muscle = '' OR LOWER(e.primaryMuscle) = LOWER(:muscle))
		  AND (:secondaryMuscle = '' OR LOWER(e.secondaryMuscle) = LOWER(:secondaryMuscle))
		  AND (:equipment = '' OR LOWER(e.equipment) = LOWER(:equipment))
	""")
	Page<Exercise> searchForUser(
		@Param("userId") UUID userId,
		@Param("q") String q,
		@Param("muscle") String muscle,
		@Param("secondaryMuscle") String secondaryMuscle,
		@Param("equipment") String equipment,
		@Param("includeArchived") boolean includeArchived,
		Pageable pageable);

	@Query("""
		SELECT DISTINCT e.primaryMuscle FROM Exercise e
		WHERE (e.userId IS NULL OR e.userId = :userId)
		  AND e.isArchived = false
		ORDER BY e.primaryMuscle
	""")
	List<String> findDistinctPrimaryMuscles(@Param("userId") UUID userId);

	@Query("""
		SELECT DISTINCT e.secondaryMuscle FROM Exercise e
		WHERE (e.userId IS NULL OR e.userId = :userId)
		  AND e.isArchived = false
		  AND e.secondaryMuscle IS NOT NULL AND TRIM(e.secondaryMuscle) <> ''
		ORDER BY e.secondaryMuscle
	""")
	List<String> findDistinctSecondaryMuscles(@Param("userId") UUID userId);

	@Query("""
		SELECT DISTINCT e.equipment FROM Exercise e
		WHERE (e.userId IS NULL OR e.userId = :userId)
		  AND e.isArchived = false
		  AND e.equipment IS NOT NULL AND TRIM(e.equipment) <> ''
		ORDER BY e.equipment
	""")
	List<String> findDistinctEquipment(@Param("userId") UUID userId);

	@Query("""
		SELECT CASE WHEN COUNT(e) > 0 THEN true ELSE false END
		FROM Exercise e
		WHERE (e.userId IS NULL OR e.userId = :userId)
		  AND LOWER(TRIM(e.name)) = LOWER(TRIM(:name))
	""")
	boolean existsExerciseNameDuplicate(@Param("name") String name, @Param("userId") UUID userId);

	/** Mesma regra de {@link #existsExerciseNameDuplicate}, ignorando o próprio exercício em edição. */
	@Query("""
		SELECT CASE WHEN COUNT(e) > 0 THEN true ELSE false END
		FROM Exercise e
		WHERE (e.userId IS NULL OR e.userId = :userId)
		  AND e.id <> :id
		  AND LOWER(TRIM(e.name)) = LOWER(TRIM(:name))
	""")
	boolean existsExerciseNameDuplicateExcluding(
		@Param("name") String name, @Param("userId") UUID userId, @Param("id") UUID id);
}
