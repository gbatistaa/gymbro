package com.gbatistadev.gymbro.playlist;

import com.gbatistadev.gymbro.TestcontainersConfiguration;
import com.gbatistadev.gymbro.config.jwt.JwtService;
import com.gbatistadev.gymbro.exercise.Exercise;
import com.gbatistadev.gymbro.exercise.ExerciseRepository;
import com.gbatistadev.gymbro.user.UserService;
import com.gbatistadev.gymbro.user.dto.CreateUserDto;
import com.gbatistadev.gymbro.user.dto.UserDto;
import com.jayway.jsonpath.JsonPath;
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

import java.util.UUID;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@DisplayName("Playlist flow")
class PlaylistFlowIT {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserService userService;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private ExerciseRepository exerciseRepository;

    @Test
    @DisplayName("create, add, reorder, update, clone and delete a routine")
    void shouldRunRoutineLifecycle() throws Exception {
        UserDto owner = createUser();
        String auth = bearer(owner);
        Exercise supino = createExercise(owner.getId(), "Supino");
        Exercise agachamento = createExercise(owner.getId(), "Agachamento");
        Exercise remada = createExercise(owner.getId(), "Remada");

        String playlistId = createPlaylist(auth, "Push");

        String first = addExercise(auth, playlistId, supino, 3);
        String second = addExercise(auth, playlistId, agachamento, 4);
        String third = addExercise(auth, playlistId, remada, 3);

        mockMvc.perform(get("/api/playlists/{id}", playlistId).header(HttpHeaders.AUTHORIZATION, auth))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.exercises.length()").value(3))
            .andExpect(jsonPath("$.exercises[0].id").value(first))
            .andExpect(jsonPath("$.exercises[0].orderIndex").value(0))
            .andExpect(jsonPath("$.exercises[0].targetRepsMin").value(8))
            .andExpect(jsonPath("$.exercises[0].targetRepsMax").value(12));

        String reorder = """
            {"items":[
              {"playlistExerciseId":"%s","orderIndex":0},
              {"playlistExerciseId":"%s","orderIndex":1},
              {"playlistExerciseId":"%s","orderIndex":2}
            ]}
            """.formatted(third, second, first);

        mockMvc.perform(put("/api/playlists/{id}/order", playlistId)
                .header(HttpHeaders.AUTHORIZATION, auth)
                .contentType(MediaType.APPLICATION_JSON)
                .content(reorder))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.exercises[0].id").value(third))
            .andExpect(jsonPath("$.exercises[2].id").value(first));

        mockMvc.perform(patch("/api/playlists/{id}/exercises/{itemId}", playlistId, first)
                .header(HttpHeaders.AUTHORIZATION, auth)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"targetSets\":5}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.targetSets").value(5))
            .andExpect(jsonPath("$.targetRepsMin").value(8));

        MvcResult cloneResult = mockMvc.perform(post("/api/playlists/{id}/clone", playlistId)
                .header(HttpHeaders.AUTHORIZATION, auth))
            .andExpect(status().isCreated())
            .andReturn();
        String cloneId = JsonPath.read(
            cloneResult.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(get("/api/playlists/{id}", cloneId).header(HttpHeaders.AUTHORIZATION, auth))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.name").value("Push (cópia)"))
            .andExpect(jsonPath("$.exercises.length()").value(3));

        mockMvc.perform(delete("/api/playlists/{id}", playlistId).header(HttpHeaders.AUTHORIZATION, auth))
            .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/playlists/{id}", playlistId).header(HttpHeaders.AUTHORIZATION, auth))
            .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/playlists").header(HttpHeaders.AUTHORIZATION, auth))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[*].id", not(hasItem(playlistId))))
            .andExpect(jsonPath("$[*].id", hasItem(cloneId)));
    }

    @Test
    @DisplayName("playlist list summarizes exercise count and latest finished session")
    void shouldSummarizePlaylists() throws Exception {
        UserDto owner = createUser();
        String auth = bearer(owner);
        String otherUserAuth = bearer(createUser());
        Exercise first = createExercise(owner.getId(), "Summary first");
        Exercise second = createExercise(owner.getId(), "Summary second");
        String playlistId = createPlaylist(auth, "Summary routine");
        String emptyPlaylistId = createPlaylist(auth, "Empty routine");
        createPlaylist(otherUserAuth, "Other user's routine");
        addExercise(auth, playlistId, first, 3);
        addExercise(auth, playlistId, second, 4);

        markAsDone(auth, playlistId);
        markAsDone(auth, playlistId);

        mockMvc.perform(get("/api/playlists").header(HttpHeaders.AUTHORIZATION, auth))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(2))
            .andExpect(jsonPath("$[?(@.id == '%s')].exerciseCount".formatted(playlistId))
                .value(org.hamcrest.Matchers.contains(2)))
            .andExpect(jsonPath("$[?(@.id == '%s')].lastPerformedAt".formatted(playlistId))
                .isNotEmpty())
            .andExpect(jsonPath("$[?(@.id == '%s')].exerciseCount".formatted(emptyPlaylistId))
                .value(org.hamcrest.Matchers.contains(0)))
            .andExpect(jsonPath("$[?(@.id == '%s')].lastPerformedAt".formatted(emptyPlaylistId))
                .value(org.hamcrest.Matchers.contains(org.hamcrest.Matchers.nullValue())));
    }

    @Test
    @DisplayName("a routine is invisible to other users")
    void shouldIsolatePlaylistsBetweenUsers() throws Exception {
        UserDto ownerUser = createUser();
        String owner = bearer(ownerUser);
        String other = bearer(createUser());
        Exercise exercise = createExercise(ownerUser.getId(), "Supino");
        String playlistId = createPlaylist(owner, "Push");

        mockMvc.perform(get("/api/playlists/{id}", playlistId).header(HttpHeaders.AUTHORIZATION, other))
            .andExpect(status().isNotFound());

        mockMvc.perform(post("/api/playlists/{id}/exercises", playlistId)
                .header(HttpHeaders.AUTHORIZATION, other)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"exerciseId":"%s","targetSets":3}
                    """.formatted(exercise.getId())))
            .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("a workout session can start from a routine")
    void shouldStartSessionFromPlaylist() throws Exception {
        UserDto owner = createUser();
        String auth = bearer(owner);
        Exercise exercise = createExercise(owner.getId(), "Supino");
        String playlistId = createPlaylist(auth, "Push");
        addExercise(auth, playlistId, exercise, 3);

        mockMvc.perform(post("/api/sessions")
                .header(HttpHeaders.AUTHORIZATION, auth)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"playlistId":"%s"}
                    """.formatted(playlistId)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.playlistId").value(playlistId))
            .andExpect(jsonPath("$.status").value("IN_PROGRESS"));
    }

    @Test
    @DisplayName("plan border color is normalized, listed, cloned and can be cleared")
    void shouldKeepPlanColor() throws Exception {
        UserDto owner = createUser();
        String auth = bearer(owner);

        MvcResult created = mockMvc.perform(post("/api/playlists")
                .header(HttpHeaders.AUTHORIZATION, auth)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"name":"Colored","color":"#4ade80"}
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.color").value("#4ADE80"))
            .andReturn();
        String playlistId = JsonPath.read(created.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(get("/api/playlists").header(HttpHeaders.AUTHORIZATION, auth))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].color").value("#4ADE80"));

        mockMvc.perform(post("/api/playlists/{id}/clone", playlistId).header(HttpHeaders.AUTHORIZATION, auth))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.color").value("#4ADE80"));

        mockMvc.perform(put("/api/playlists/{id}", playlistId)
                .header(HttpHeaders.AUTHORIZATION, auth)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"name":"Colored","color":null}
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.color").doesNotExist());

        mockMvc.perform(get("/api/playlists/{id}", playlistId).header(HttpHeaders.AUTHORIZATION, auth))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.color").doesNotExist());

        mockMvc.perform(post("/api/playlists")
                .header(HttpHeaders.AUTHORIZATION, auth)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"name":"Invalid color","color":"red"}
                    """))
            .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("a created exercise keeps its secondary muscle and description")
    void shouldCreateExerciseWithDescription() throws Exception {
        UserDto owner = createUser();
        String auth = bearer(owner);

        mockMvc.perform(post("/api/exercises")
                .header(HttpHeaders.AUTHORIZATION, auth)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"name":"Crucifixo inclinado %s","primaryMuscle":"Peito",
                     "secondaryMuscle":"Ombro","description":"Banco a 30 graus"}
                    """.formatted(UUID.randomUUID().toString().substring(0, 8))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.secondaryMuscle").value("Ombro"))
            .andExpect(jsonPath("$.description").value("Banco a 30 graus"));
    }

    @Test
    @DisplayName("search finds an exercise the user created")
    void shouldFindOwnExercise() throws Exception {
        UserDto owner = createUser();
        String auth = bearer(owner);
        mockMvc.perform(post("/api/exercises")
                .header(HttpHeaders.AUTHORIZATION, auth)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"name":"Supino reto","primaryMuscle":"Peito","secondaryMuscle":"Tríceps",
                     "equipment":"Barra"}
                    """))
            .andExpect(status().isCreated());

        mockMvc.perform(get("/api/exercises")
                .param("q", "Supino reto")
                .param("muscle", "Peito")
                .header(HttpHeaders.AUTHORIZATION, auth))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalElements").value(1))
            .andExpect(jsonPath("$.content[0].name").value("Supino Reto"));
    }

    private String bearer(UserDto user) {
        return "Bearer " + jwtService.createAccessToken(user.getId(), user.getEmail());
    }

    private UserDto createUser() {
        return userService.create(new CreateUserDto(
            "User",
            "u" + UUID.randomUUID().toString().substring(0, 8),
            "user-" + UUID.randomUUID() + "@example.com",
            "password123"
        ));
    }

    private Exercise createExercise(UUID userId, String prefix) {
        Exercise exercise = new Exercise();
        exercise.setUserId(userId);
        exercise.setName(prefix + "-" + UUID.randomUUID());
        exercise.setPrimaryMuscle("Peito");
        exercise.setSecondaryMuscle("Tríceps");
        return exerciseRepository.save(exercise);
    }

    private String createPlaylist(String auth, String name) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/playlists")
                .header(HttpHeaders.AUTHORIZATION, auth)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"name":"%s","description":"test"}
                    """.formatted(name)))
            .andExpect(status().isCreated())
            .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.id");
    }

    private String addExercise(
        String auth, String playlistId, Exercise exercise, int targetSets
    ) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/playlists/{id}/exercises", playlistId)
                .header(HttpHeaders.AUTHORIZATION, auth)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"exerciseId":"%s","targetSets":%d,"targetRepsMin":8,"targetRepsMax":12,"restSeconds":90}
                    """.formatted(exercise.getId(), targetSets)))
            .andExpect(status().isCreated())
            .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.id");
    }

    private void markAsDone(String auth, String playlistId) throws Exception {
        mockMvc.perform(post("/api/playlists/{id}/completions", playlistId)
                .header(HttpHeaders.AUTHORIZATION, auth))
            .andExpect(status().isCreated());
    }

}
