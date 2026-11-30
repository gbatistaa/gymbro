package com.gbatistadev.gymbro.exercise;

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
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.ArgumentMatchers;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("Exercise test class")
class ExerciseServiceTest {

    @Mock
    private ExerciseRepository repository;

    @Mock
    private PlaylistExerciseRepository playlistExercises;

    @Mock
    private WorkoutLogRepository workoutLogs;

    @Mock
    private ExerciseMapper mapper;

    @Mock
    private PageMapper pageMapper;

    @Mock
    private CurrentUser currentUser;

    @InjectMocks
    private ExerciseService service;

    private final UUID userId = UUID.randomUUID();

    @Test
    @DisplayName("create capitalizes the name and assigns the current user as owner")
    void shouldCreateExerciseForCurrentUser() {
        CreateExerciseDto dto = new CreateExerciseDto("supino RETO", "chest", "triceps", null, "Barra", 2.5);
        Exercise entity = new Exercise();
        ExerciseDto expected = new ExerciseDto();

        when(currentUser.id()).thenReturn(userId);
        when(repository.existsExerciseNameDuplicate("Supino Reto", userId)).thenReturn(false);
        when(mapper.toEntity(dto)).thenReturn(entity);
        when(mapper.toDto(entity)).thenReturn(expected);

        ExerciseDto result = service.create(dto);

        assertSame(expected, result);
        assertEquals("Supino Reto", entity.getName());
        assertEquals(userId, entity.getUserId());
        verify(repository).save(entity);
    }

    @Test
    @DisplayName("create rejects a name that already exists globally or for the same user")
    void shouldRejectDuplicateName() {
        CreateExerciseDto dto = new CreateExerciseDto("Supino Reto", "chest", "triceps", null, null, null);

        when(currentUser.id()).thenReturn(userId);
        when(repository.existsExerciseNameDuplicate("Supino Reto", userId)).thenReturn(true);

        assertThrows(ResourceAlreadyExistsException.class, () -> service.create(dto));
        verify(repository, never()).save(any());
    }

    @Test
    @DisplayName("search trims filters, clamps pagination and maps the page")
    void shouldSearchExercises() {
        Exercise global = new Exercise();
        Exercise mine = new Exercise();
        mine.setUserId(userId);
        Page<Exercise> page = new PageImpl<>(List.of(global, mine), PageRequest.of(0, 20), 2);

        when(currentUser.id()).thenReturn(userId);
        when(repository.searchForUser(
            eq(userId), eq("supino"), eq("Peito"), eq("Tríceps"), eq("Barra"), eq(false), any(Pageable.class)))
            .thenReturn(page);
        when(mapper.toDto(any(Exercise.class))).thenReturn(new ExerciseDto());

        PageDto<ExerciseDto> expected = new PageDto<>(
            List.of(new ExerciseDto(), new ExerciseDto()), 0, 20, 2, 1);
        when(pageMapper.toDto(ArgumentMatchers.<Page<ExerciseDto>>any()))
            .thenReturn(expected);

        assertSame(expected, service.search(" supino ", " Peito ", " Tríceps ", "Barra", false, 0, 20, null));

        ArgumentCaptor<Pageable> captor = ArgumentCaptor.forClass(Pageable.class);
        verify(repository).searchForUser(
            eq(userId), eq("supino"), eq("Peito"), eq("Tríceps"), eq("Barra"), eq(false), captor.capture());
        assertEquals(20, captor.getValue().getPageSize());
    }

    @Test
    @DisplayName("search sorts by the whitelisted field, with - prefix for descending and name as tiebreaker")
    void shouldSortByWhitelistedField() {
        Page<Exercise> page = new PageImpl<>(List.of(), PageRequest.of(0, 20), 0);

        when(currentUser.id()).thenReturn(userId);
        when(repository.searchForUser(
            eq(userId), eq(""), eq(""), eq(""), eq(""), eq(false), any(Pageable.class)))
            .thenReturn(page);
        when(pageMapper.toDto(ArgumentMatchers.<Page<ExerciseDto>>any()))
            .thenReturn(new PageDto<>(List.of(), 0, 20, 0, 0));

        service.search(null, null, null, null, false, 0, 20, "-createdAt");

        ArgumentCaptor<Pageable> captor = ArgumentCaptor.forClass(Pageable.class);
        verify(repository).searchForUser(
            eq(userId), eq(""), eq(""), eq(""), eq(""), eq(false), captor.capture());
        // o nome desempata, para a ordem não variar entre páginas
        assertEquals(
            org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Order.desc("createdAt"))
                .and(org.springframework.data.domain.Sort.by("name")),
            captor.getValue().getSort());
    }

    @Test
    @DisplayName("search with an unknown sort field fails with VALIDATION_FAILED")
    void shouldRejectUnknownSortField() {
        // parseSort roda antes de qualquer acesso ao banco: nenhum stub é necessário
        InvalidSortException exception = assertThrows(
            InvalidSortException.class,
            () -> service.search(null, null, null, null, false, 0, 20, "bogus"));

        assertEquals("VALIDATION_FAILED", exception.getCode());
    }

    @Test
    @DisplayName("muscles lists distinct primary muscles without duplicating by case")
    void shouldListDistinctMuscles() {
        when(currentUser.id()).thenReturn(userId);
        when(repository.findDistinctPrimaryMuscles(userId))
            .thenReturn(List.of("Peito", "peito", "Costas"));

        assertEquals(List.of("Costas", "Peito"), service.muscles());
    }

    @Test
    @DisplayName("update edits a custom exercise owned by the current user")
    void shouldUpdateOwnExercise() {
        UUID id = UUID.randomUUID();
        Exercise entity = new Exercise();
        entity.setUserId(userId);
        entity.setName("Old");
        UpdateExerciseDto dto = new UpdateExerciseDto("New", "chest", "triceps", null, "Barra", 2.5);

        when(currentUser.id()).thenReturn(userId);
        when(repository.findById(id)).thenReturn(Optional.of(entity));
        when(mapper.toDto(entity)).thenReturn(new ExerciseDto());

        service.update(dto, id);

        verify(mapper).updateEntity(dto, entity);
        assertEquals("New", entity.getName());
    }

    @Test
    @DisplayName("update rejects a name already used by another visible exercise")
    void shouldRejectDuplicateNameOnUpdate() {
        UUID id = UUID.randomUUID();
        Exercise entity = new Exercise();
        entity.setUserId(userId);
        entity.setName("Old");

        when(currentUser.id()).thenReturn(userId);
        when(repository.findById(id)).thenReturn(Optional.of(entity));
        when(repository.existsExerciseNameDuplicateExcluding("Supino Reto", userId, id)).thenReturn(true);

        assertThrows(ResourceAlreadyExistsException.class,
            () -> service.update(
                new UpdateExerciseDto("supino reto", "Peito", null, null, null, null), id));
        verifyNoInteractions(mapper);
        assertEquals("Old", entity.getName());
    }

    @Test
    @DisplayName("update rejects a global catalog exercise")
    void shouldRejectGlobalExerciseUpdate() {
        UUID id = UUID.randomUUID();
        Exercise entity = new Exercise();

        when(repository.findById(id)).thenReturn(Optional.of(entity));

        assertThrows(ForbiddenException.class,
            () -> service.update(
                new UpdateExerciseDto("New", "chest", "triceps", null, null, null), id));
        verifyNoInteractions(mapper);
    }

    @Test
    @DisplayName("update hides an exercise owned by another user")
    void shouldHideForeignExercise() {
        UUID id = UUID.randomUUID();
        Exercise entity = new Exercise();
        entity.setUserId(UUID.randomUUID());

        when(repository.findById(id)).thenReturn(Optional.of(entity));
        when(currentUser.id()).thenReturn(userId);

        assertThrows(NotFoundException.class,
            () -> service.update(
                new UpdateExerciseDto("New", "chest", "triceps", null, null, null), id));
        verifyNoInteractions(mapper);
    }

    @Test
    @DisplayName("remove deletes a custom exercise that no routine or workout uses")
    void shouldDeleteUnusedExercise() {
        UUID id = UUID.randomUUID();
        Exercise entity = new Exercise();
        entity.setUserId(userId);
        entity.setIsArchived(false);

        when(repository.findById(id)).thenReturn(Optional.of(entity));
        when(currentUser.id()).thenReturn(userId);
        when(playlistExercises.existsByExerciseId(id)).thenReturn(false);
        when(workoutLogs.existsByExerciseId(id)).thenReturn(false);

        assertEquals(ExerciseRemoval.DELETED, service.remove(id));

        verify(repository).delete(entity);
        verify(repository, never()).save(any());
    }

    @Test
    @DisplayName("remove archives an exercise used by a routine, keeping the history")
    void shouldArchiveExerciseUsedByRoutine() {
        UUID id = UUID.randomUUID();
        Exercise entity = new Exercise();
        entity.setUserId(userId);
        entity.setIsArchived(false);

        when(repository.findById(id)).thenReturn(Optional.of(entity));
        when(currentUser.id()).thenReturn(userId);
        when(playlistExercises.existsByExerciseId(id)).thenReturn(true);

        assertEquals(ExerciseRemoval.ARCHIVED, service.remove(id));

        assertTrue(entity.getIsArchived());
        verify(repository).save(entity);
        verify(repository, never()).delete(any(Exercise.class));
    }

    @Test
    @DisplayName("remove archives an exercise that only appears in workout logs")
    void shouldArchiveExerciseUsedByWorkoutLog() {
        UUID id = UUID.randomUUID();
        Exercise entity = new Exercise();
        entity.setUserId(userId);
        entity.setIsArchived(false);

        when(repository.findById(id)).thenReturn(Optional.of(entity));
        when(currentUser.id()).thenReturn(userId);
        when(playlistExercises.existsByExerciseId(id)).thenReturn(false);
        when(workoutLogs.existsByExerciseId(id)).thenReturn(true);

        assertEquals(ExerciseRemoval.ARCHIVED, service.remove(id));

        assertTrue(entity.getIsArchived());
        verify(repository, never()).delete(any(Exercise.class));
    }

    @Test
    @DisplayName("remove is idempotent for an already archived exercise")
    void shouldRemoveArchivedExerciseIdempotently() {
        UUID id = UUID.randomUUID();
        Exercise entity = new Exercise();
        entity.setUserId(userId);
        entity.setIsArchived(true);

        when(repository.findById(id)).thenReturn(Optional.of(entity));
        when(currentUser.id()).thenReturn(userId);

        assertEquals(ExerciseRemoval.ARCHIVED, service.remove(id));

        verify(repository, never()).save(any());
        verify(repository, never()).delete(any(Exercise.class));
        verifyNoInteractions(playlistExercises, workoutLogs);
    }

    @Test
    @DisplayName("remove rejects a global exercise")
    void shouldRejectRemovalOfGlobalExercise() {
        UUID id = UUID.randomUUID();
        Exercise entity = new Exercise();

        when(repository.findById(id)).thenReturn(Optional.of(entity));

        assertThrows(ForbiddenException.class, () -> service.remove(id));
        verify(repository, never()).save(any());
        verify(repository, never()).delete(any(Exercise.class));
    }

    @Test
    @DisplayName("filters lists distinct primary, secondary and equipment values without duplicating by case")
    void shouldListFilterOptions() {
        when(currentUser.id()).thenReturn(userId);
        when(repository.findDistinctPrimaryMuscles(userId)).thenReturn(List.of("Peito", "peito", "Costas"));
        when(repository.findDistinctSecondaryMuscles(userId)).thenReturn(List.of("Tríceps", " tríceps"));
        when(repository.findDistinctEquipment(userId)).thenReturn(List.of("Máquina", "Barra"));

        assertEquals(
            new ExerciseFiltersDto(List.of("Costas", "Peito"), List.of("Tríceps"), List.of("Barra", "Máquina")),
            service.filters());
    }
}
