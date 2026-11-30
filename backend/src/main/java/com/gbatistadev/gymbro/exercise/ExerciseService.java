package com.gbatistadev.gymbro.exercise;

import com.gbatistadev.gymbro.common.aspect.Logging;
import com.gbatistadev.gymbro.common.dto.PageDto;
import com.gbatistadev.gymbro.common.mapper.PageMapper;
import com.gbatistadev.gymbro.common.security.CurrentUser;
import com.gbatistadev.gymbro.errors.exceptions.ForbiddenException;
import com.gbatistadev.gymbro.errors.exceptions.InvalidSortException;
import com.gbatistadev.gymbro.errors.exceptions.NotFoundException;
import com.gbatistadev.gymbro.errors.exceptions.ResourceAlreadyExistsException;
import com.gbatistadev.gymbro.exercise.dto.CreateExerciseDto;
import com.gbatistadev.gymbro.exercise.dto.ExerciseDto;
import com.gbatistadev.gymbro.exercise.dto.ExerciseFiltersDto;
import com.gbatistadev.gymbro.exercise.dto.ExerciseRemoval;
import com.gbatistadev.gymbro.exercise.dto.UpdateExerciseDto;
import com.gbatistadev.gymbro.playlist_exercises.PlaylistExerciseRepository;
import com.gbatistadev.gymbro.workout_logs.WorkoutLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
@RequiredArgsConstructor
public class ExerciseService {
    static final String DUPLICATE_NAME_MESSAGE = "Já existe um exercício com esse nome.";

    /** Campos aceitos em {@code sort}; nenhum nome de coluna vindo do cliente chega ao SQL. */
    private static final Set<String> SORTABLE_FIELDS =
        Set.of("name", "createdAt", "incrementKg", "primaryMuscle", "equipment");

    private final ExerciseRepository repository;
    private final PlaylistExerciseRepository playlistExercises;
    private final WorkoutLogRepository workoutLogs;
    private final ExerciseMapper mapper;
    private final PageMapper pageMapper;
    private final CurrentUser currentUser;

    @Transactional
    public ExerciseDto create(CreateExerciseDto dto) throws ResourceAlreadyExistsException {
        String name = capitalize(dto.name());
        UUID userId = currentUser.id();
        if (repository.existsExerciseNameDuplicate(name, userId)) {
            throw new ResourceAlreadyExistsException(DUPLICATE_NAME_MESSAGE);
        }

        Exercise exercise = mapper.toEntity(dto);
        exercise.setName(name);
        exercise.setUserId(userId);
        repository.save(exercise);

        return mapper.toDto(exercise);
    }

    @Transactional(readOnly = true)
    public PageDto<ExerciseDto> search(
        String q,
        String muscle,
        String secondaryMuscle,
        String equipment,
        boolean includeArchived,
        int page,
        int size,
        String sort
    ) {
        PageRequest pageable = PageRequest.of(
            Math.max(page, 0),
            Math.clamp(size, 1, 100),
            parseSort(sort));

        Page<ExerciseDto> result = repository
            .searchForUser(
                currentUser.id(),
                trimmed(q),
                trimmed(muscle),
                trimmed(secondaryMuscle),
                trimmed(equipment),
                includeArchived,
                pageable)
            .map(mapper::toDto);

        return pageMapper.toDto(result);
    }

    @Transactional(readOnly = true)
    public List<String> muscles() {
        return distinctIgnoringCase(repository.findDistinctPrimaryMuscles(currentUser.id()));
    }

    /** Opções dos filtros da biblioteca, a partir dos exercícios que o usuário enxerga. */
    @Transactional(readOnly = true)
    public ExerciseFiltersDto filters() {
        UUID userId = currentUser.id();
        return new ExerciseFiltersDto(
            distinctIgnoringCase(repository.findDistinctPrimaryMuscles(userId)),
            distinctIgnoringCase(repository.findDistinctSecondaryMuscles(userId)),
            distinctIgnoringCase(repository.findDistinctEquipment(userId)));
    }

    @Transactional
    @Logging(action = "UPDATE")
    public ExerciseDto update(UpdateExerciseDto dto, UUID id) {
        Exercise entity = findEditable(id);
        String name = capitalize(dto.name());
        if (repository.existsExerciseNameDuplicateExcluding(name, entity.getUserId(), id)) {
            throw new ResourceAlreadyExistsException(DUPLICATE_NAME_MESSAGE);
        }

        mapper.updateEntity(dto, entity);
        entity.setName(name);

        return mapper.toDto(entity);
    }

    /**
     * Exclui um exercício próprio. Se ele já aparece em fichas ou no histórico, apagar levaria os
     * treinos junto (cascata), então ele é arquivado: some da biblioteca e o histórico continua.
     */
    @Transactional
    public ExerciseRemoval remove(UUID id) {
        Exercise entity = findEditable(id);
        if (Boolean.TRUE.equals(entity.getIsArchived())) {
            return ExerciseRemoval.ARCHIVED;
        }
        if (playlistExercises.existsByExerciseId(id) || workoutLogs.existsByExerciseId(id)) {
            entity.setIsArchived(true);
            repository.save(entity);
            return ExerciseRemoval.ARCHIVED;
        }

        repository.delete(entity);
        return ExerciseRemoval.DELETED;
    }

    private Sort parseSort(String sort) {
        if (sort == null || sort.isBlank()) {
            return Sort.by("name");
        }
        boolean descending = sort.startsWith("-");
        String field = descending ? sort.substring(1) : sort;
        if (!SORTABLE_FIELDS.contains(field)) {
            throw new InvalidSortException(sort);
        }
        Sort primary = descending ? Sort.by(Sort.Order.desc(field)) : Sort.by(Sort.Order.asc(field));
        // desempate pelo nome: a ordem fica estável entre páginas
        return field.equals("name") ? primary : primary.and(Sort.by("name"));
    }

    private Exercise findEditable(UUID id) {
        Exercise entity = repository.findById(id)
            .orElseThrow(() -> new NotFoundException("Exercício não encontrado."));

        if (entity.getUserId() == null) {
            throw new ForbiddenException("Exercícios do catálogo não podem ser alterados.");
        }
        if (!entity.getUserId().equals(currentUser.id())) {
            throw new NotFoundException("Exercício não encontrado.");
        }
        return entity;
    }

    /** Uma entrada por valor, sem diferenciar caixa; "Peito" vence "peito" em qualquer collation. */
    private static List<String> distinctIgnoringCase(List<String> values) {
        Map<String, String> byLower = new LinkedHashMap<>();
        for (String value : values) {
            String clean = value.trim();
            byLower.merge(clean.toLowerCase(Locale.ROOT), clean,
                (current, candidate) -> candidate.compareTo(current) < 0 ? candidate : current);
        }
        return byLower.values().stream()
            .sorted(String.CASE_INSENSITIVE_ORDER)
            .toList();
    }

    private static String trimmed(String value) {
        return value == null ? "" : value.trim();
    }

    private String capitalize(String text) {
        return Stream.of(text.trim().split(" "))
            .map(word -> word.isEmpty() ? word
                : word.substring(0, 1).toUpperCase(Locale.ROOT) + word.substring(1).toLowerCase(Locale.ROOT))
            .collect(Collectors.joining(" "));
    }
}
