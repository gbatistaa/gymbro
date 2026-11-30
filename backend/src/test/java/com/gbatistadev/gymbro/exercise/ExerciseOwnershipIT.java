package com.gbatistadev.gymbro.exercise;

import com.gbatistadev.gymbro.TestcontainersConfiguration;
import com.gbatistadev.gymbro.config.jwt.JwtService;
import com.gbatistadev.gymbro.user.UserService;
import com.gbatistadev.gymbro.user.dto.CreateUserDto;
import com.gbatistadev.gymbro.user.dto.UserDto;
import org.springframework.http.HttpHeaders;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import com.jayway.jsonpath.JsonPath;

import java.util.UUID;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@DisplayName("Exercise ownership isolation")
class ExerciseOwnershipIT {

    private static final String UPDATE_BODY =
        "{\"name\":\"Renamed\",\"primaryMuscle\":\"chest\",\"secondaryMuscle\":\"triceps\"}";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ExerciseRepository repository;

    @Autowired
    private UserService userService;

    @Autowired
    private JwtService jwtService;

    @Test
    @DisplayName("a user lists global exercises and only their own custom ones")
    void shouldListOnlyOwnAndGlobalExercises() throws Exception {
        UserDto userA = createUser("a");
        UserDto userB = createUser("b");
        Exercise global = createExercise(null, "Global");
        Exercise mine = createExercise(userA.getId(), "Mine");
        Exercise foreign = createExercise(userB.getId(), "Foreign");

        mockMvc.perform(get("/api/exercises").header(HttpHeaders.AUTHORIZATION, bearer(userA)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content[*].id", hasItem(global.getId().toString())))
            .andExpect(jsonPath("$.content[*].id", hasItem(mine.getId().toString())))
            .andExpect(jsonPath("$.content[*].id", not(hasItem(foreign.getId().toString()))));
    }

    @Test
    @DisplayName("deleting an unused custom exercise removes it for good")
    void shouldDeleteUnusedCustomExercise() throws Exception {
        UserDto userA = createUser("a");
        Exercise mine = createExercise(userA.getId(), "Delete");

        mockMvc.perform(delete("/api/exercises/{id}", mine.getId()).header(HttpHeaders.AUTHORIZATION, bearer(userA)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.outcome").value("DELETED"));

        mockMvc.perform(get("/api/exercises")
                .param("q", mine.getName())
                .param("includeArchived", "true")
                .header(HttpHeaders.AUTHORIZATION, bearer(userA)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalElements").value(0));
    }

    @Test
    @DisplayName("deleting an exercise used by a routine archives it and keeps the routine item")
    void shouldArchiveExerciseUsedByRoutine() throws Exception {
        UserDto userA = createUser("a");
        String auth = bearer(userA);
        Exercise mine = createExercise(userA.getId(), "InUse");

        MvcResult created = mockMvc.perform(post("/api/playlists")
                .header(HttpHeaders.AUTHORIZATION, auth)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"name":"Routine","exercises":[{"exerciseId":"%s","targetSets":3}]}
                    """.formatted(mine.getId())))
            .andExpect(status().isCreated())
            .andReturn();
        String playlistId = JsonPath.read(created.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(delete("/api/exercises/{id}", mine.getId()).header(HttpHeaders.AUTHORIZATION, auth))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.outcome").value("ARCHIVED"));

        mockMvc.perform(get("/api/exercises")
                .param("q", mine.getName())
                .header(HttpHeaders.AUTHORIZATION, auth))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalElements").value(0));

        mockMvc.perform(get("/api/exercises")
                .param("q", mine.getName())
                .param("includeArchived", "true")
                .header(HttpHeaders.AUTHORIZATION, auth))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content[0].isArchived").value(true));

        mockMvc.perform(get("/api/playlists/{id}", playlistId).header(HttpHeaders.AUTHORIZATION, auth))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.exercises.length()").value(1));
    }

    @Test
    @DisplayName("global catalog exercises cannot be deleted (403)")
    void shouldRejectGlobalExerciseDeletion() throws Exception {
        UserDto userA = createUser("a");
        Exercise global = createExercise(null, "GlobalDelete");

        mockMvc.perform(delete("/api/exercises/{id}", global.getId()).header(HttpHeaders.AUTHORIZATION, bearer(userA)))
            .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("isCustom tells the user's own exercises apart from the global catalog")
    void shouldFlagCustomExercises() throws Exception {
        UserDto userA = createUser("a");
        Exercise global = createExercise(null, "FlagGlobal");
        Exercise mine = createExercise(userA.getId(), "FlagMine");

        mockMvc.perform(get("/api/exercises")
                .param("q", global.getName())
                .header(HttpHeaders.AUTHORIZATION, bearer(userA)))
            .andExpect(jsonPath("$.content[0].isCustom").value(false));

        mockMvc.perform(get("/api/exercises")
                .param("q", mine.getName())
                .header(HttpHeaders.AUTHORIZATION, bearer(userA)))
            .andExpect(jsonPath("$.content[0].isCustom").value(true));
    }

    @Test
    @DisplayName("search filters by secondary muscle and equipment, and filters lists the options")
    void shouldFilterBySecondaryMuscleAndEquipment() throws Exception {
        UserDto userA = createUser("filters");
        String auth = bearer(userA);
        String tag = UUID.randomUUID().toString().substring(0, 8);
        Exercise match = createDetailedExercise(userA.getId(), "Match-" + tag, "Peito", "Ombro", "Polia " + tag);
        createDetailedExercise(userA.getId(), "OtherMuscle-" + tag, "Peito", "Tríceps", "Polia " + tag);
        createDetailedExercise(userA.getId(), "OtherGear-" + tag, "Peito", "Ombro", "Banco " + tag);

        mockMvc.perform(get("/api/exercises")
                .param("q", tag)
                .param("secondaryMuscle", "ombro")
                .param("equipment", "polia " + tag)
                .header(HttpHeaders.AUTHORIZATION, auth))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalElements").value(1))
            .andExpect(jsonPath("$.content[0].id").value(match.getId().toString()));

        mockMvc.perform(get("/api/exercises/filters").header(HttpHeaders.AUTHORIZATION, auth))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.primaryMuscles", hasItem("Peito")))
            .andExpect(jsonPath("$.secondaryMuscles", hasItem("Ombro")))
            .andExpect(jsonPath("$.equipment", hasItem("Polia " + tag)))
            .andExpect(jsonPath("$.equipment", hasItem("Banco " + tag)));
    }

    @Test
    @DisplayName("editing to a name that already exists fails with 409")
    void shouldRejectDuplicateNameOnUpdate() throws Exception {
        UserDto userA = createUser("dup");
        Exercise first = createExercise(userA.getId(), "First");
        Exercise second = createExercise(userA.getId(), "Second");

        mockMvc.perform(put("/api/exercises/{id}", second.getId())
                .header(HttpHeaders.AUTHORIZATION, bearer(userA))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"name":"%s","primaryMuscle":"Peito"}
                    """.formatted(first.getName())))
            .andExpect(status().isConflict());
    }

    @Test
    @DisplayName("a user cannot edit another user's custom exercise (404)")
    void shouldHideForeignExerciseOnUpdate() throws Exception {
        UserDto userA = createUser("a");
        UserDto userB = createUser("b");
        Exercise foreign = createExercise(userB.getId(), "Foreign");

        mockMvc.perform(put("/api/exercises/{id}", foreign.getId())
                .header(HttpHeaders.AUTHORIZATION, bearer(userA))
                .contentType(MediaType.APPLICATION_JSON)
                .content(UPDATE_BODY))
            .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("global catalog exercises are read-only (403)")
    void shouldRejectGlobalExerciseUpdate() throws Exception {
        UserDto userA = createUser("a");
        Exercise global = createExercise(null, "Global");

        mockMvc.perform(put("/api/exercises/{id}", global.getId())
                .header(HttpHeaders.AUTHORIZATION, bearer(userA))
                .contentType(MediaType.APPLICATION_JSON)
                .content(UPDATE_BODY))
            .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("a user can edit their own custom exercise")
    void shouldUpdateOwnExercise() throws Exception {
        UserDto userA = createUser("a");
        Exercise mine = createExercise(userA.getId(), "Mine");

        mockMvc.perform(put("/api/exercises/{id}", mine.getId())
                .header(HttpHeaders.AUTHORIZATION, bearer(userA))
                .contentType(MediaType.APPLICATION_JSON)
                .content(UPDATE_BODY))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.name").value("Renamed"))
            .andExpect(jsonPath("$.incrementKg").value(2.5));
    }

    @Test
    @DisplayName("sort orders by the whitelisted field and rejects unknown fields")
    void shouldSortExercises() throws Exception {
        UserDto userA = createUser("sort");
        createExerciseWithMuscle(userA.getId(), "Ab-aaa", "Costas");
        createExerciseWithMuscle(userA.getId(), "Zz-zzz", "Costas");

        mockMvc.perform(get("/api/exercises")
                .param("sort", "-name")
                .header(HttpHeaders.AUTHORIZATION, bearer(userA)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content[0].name").value(org.hamcrest.Matchers.startsWith("Zz-zzz")));

        mockMvc.perform(get("/api/exercises")
                .param("sort", "bogus")
                .header(HttpHeaders.AUTHORIZATION, bearer(userA)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
    }

    @Test
    @DisplayName("muscles lists distinct primary muscles visible to the user")
    void shouldListDistinctMuscles() throws Exception {
        UserDto userA = createUser("muscles");
        UserDto userB = createUser("muscles-other");
        createExerciseWithMuscle(userA.getId(), "M1", "Peito");
        createExerciseWithMuscle(userA.getId(), "M2", "peito");
        createExerciseWithMuscle(userB.getId(), "M3", "Panturrilha");

        // outros testes criam exercícios globais no mesmo banco, então o total varia; o que prova a
        // deduplicação é "Peito" (seed) e "peito" (do usuário) virarem uma única entrada
        mockMvc.perform(get("/api/exercises/muscles")
                .header(HttpHeaders.AUTHORIZATION, bearer(userA)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[?(@ =~ /^peito$/i)]", org.hamcrest.Matchers.hasSize(1)))
            .andExpect(jsonPath("$[*]", org.hamcrest.Matchers.hasItem("Abdômen")))
            .andExpect(jsonPath("$[*]", org.hamcrest.Matchers.hasItem("Peito")))
            .andExpect(jsonPath("$[*]", org.hamcrest.Matchers.not(org.hamcrest.Matchers.hasItem("Panturrilha"))));
    }

    private UserDto createUser(String prefix) {
        return userService.create(new CreateUserDto(
            "User " + prefix,
            "u" + UUID.randomUUID().toString().substring(0, 8),
            "user-" + prefix + "-" + UUID.randomUUID() + "@example.com",
            "password123"
        ));
    }

    private Exercise createExercise(UUID userId, String prefix) {
        Exercise exercise = new Exercise();
        exercise.setUserId(userId);
        exercise.setName(prefix + "-" + UUID.randomUUID());
        exercise.setPrimaryMuscle("chest");
        exercise.setSecondaryMuscle("triceps");
        return repository.save(exercise);
    }

    private Exercise createDetailedExercise(
        UUID userId, String name, String primaryMuscle, String secondaryMuscle, String equipment
    ) {
        Exercise exercise = new Exercise();
        exercise.setUserId(userId);
        exercise.setName(name);
        exercise.setPrimaryMuscle(primaryMuscle);
        exercise.setSecondaryMuscle(secondaryMuscle);
        exercise.setEquipment(equipment);
        return repository.save(exercise);
    }

    private Exercise createExerciseWithMuscle(UUID userId, String prefix, String muscle) {
        Exercise exercise = new Exercise();
        exercise.setUserId(userId);
        exercise.setName(prefix + "-" + UUID.randomUUID());
        exercise.setPrimaryMuscle(muscle);
        return repository.save(exercise);
    }

    private String bearer(UserDto user) {
        return "Bearer " + jwtService.createAccessToken(user.getId(), user.getEmail());
    }
}
