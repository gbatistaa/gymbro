package com.gbatistadev.gymbro.user;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("UsernameGenerator")
class UsernameGeneratorTest {
    private static final String FORMAT = "^[a-z0-9_]([a-z0-9_.]*[a-z0-9_])?$";

    @Mock private UserRepository repository;

    private UsernameGenerator generator;

    @BeforeEach
    void setUp() {
        generator = new UsernameGenerator(repository);
    }

    @Test
    @DisplayName("usa a parte local do e-mail em minúsculas")
    void usesLocalPart() {
        when(repository.existsByUsernameIgnoreCase(anyString())).thenReturn(false);

        assertEquals("ana.souza", generator.fromEmail("Ana.Souza@gmail.com"));
    }

    @Test
    @DisplayName("troca caracteres fora do formato e remove pontos nas pontas")
    void sanitizes() {
        when(repository.existsByUsernameIgnoreCase(anyString())).thenReturn(false);

        assertEquals("ana.souza", generator.fromEmail(".ana+-souza.@gmail.com"));
    }

    @Test
    @DisplayName("em colisão, acrescenta sufixo numérico")
    void appendsSuffixOnCollision() {
        when(repository.existsByUsernameIgnoreCase("ana")).thenReturn(true);
        when(repository.existsByUsernameIgnoreCase("ana2")).thenReturn(true);
        when(repository.existsByUsernameIgnoreCase("ana3")).thenReturn(false);

        assertEquals("ana3", generator.fromEmail("ana@gmail.com"));
    }

    @Test
    @DisplayName("parte local longa cabe em 30 caracteres mesmo com sufixo")
    void respectsMaxLength() {
        String longName = "a".repeat(40);
        when(repository.existsByUsernameIgnoreCase("a".repeat(30))).thenReturn(true);
        when(repository.existsByUsernameIgnoreCase("a".repeat(29) + "2")).thenReturn(false);

        assertEquals("a".repeat(29) + "2", generator.fromEmail(longName + "@gmail.com"));
    }

    @Test
    @DisplayName("parte local curta demais vira user_ + trecho aleatório")
    void fallsBackForShortLocalPart() {
        when(repository.existsByUsernameIgnoreCase(anyString())).thenReturn(false);

        String username = generator.fromEmail("a@gmail.com");

        assertTrue(username.startsWith("user_"));
        assertTrue(username.matches(FORMAT));
    }
}
