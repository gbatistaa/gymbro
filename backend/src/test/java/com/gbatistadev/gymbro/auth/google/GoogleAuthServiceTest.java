package com.gbatistadev.gymbro.auth.google;

import com.gbatistadev.gymbro.auth.AuthService;
import com.gbatistadev.gymbro.auth.AuthSession;
import com.gbatistadev.gymbro.errors.exceptions.ConflictException;
import com.gbatistadev.gymbro.errors.exceptions.UnauthorizedException;
import com.gbatistadev.gymbro.user.User;
import com.gbatistadev.gymbro.user.UserRepository;
import com.gbatistadev.gymbro.user.UsernameGenerator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("GoogleAuthService")
class GoogleAuthServiceTest {
    private static final String CREDENTIAL = "id-token";
    private static final GoogleIdentity ANA =
        new GoogleIdentity("google-sub-123", "Ana@Gmail.com", true, "Ana Souza");

    @Mock private GoogleIdTokenVerifier verifier;
    @Mock private UserRepository userRepository;
    @Mock private UsernameGenerator usernameGenerator;
    @Mock private AuthService authService;

    private GoogleAuthService service;
    private final AuthSession session = new AuthSession(null, "access", "refresh");

    @BeforeEach
    void setUp() {
        service = new GoogleAuthService(verifier, userRepository, usernameGenerator, authService);
    }

    @Test
    @DisplayName("conta já vinculada entra direto, sem criar nem vincular")
    void signsInLinkedAccount() {
        User linked = user("ana@gmail.com", "google-sub-123");
        when(verifier.verify(CREDENTIAL)).thenReturn(ANA);
        when(userRepository.findByGoogleSubject("google-sub-123")).thenReturn(Optional.of(linked));
        when(authService.openSession(linked)).thenReturn(session);

        assertSame(session, service.authenticate(CREDENTIAL));
        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("conta com senha e mesmo e-mail é vinculada ao Google e mantém a senha")
    void linksExistingPasswordAccount() {
        User existing = user("ana@gmail.com", null);
        existing.setPasswordHash("hash");
        when(verifier.verify(CREDENTIAL)).thenReturn(ANA);
        when(userRepository.findByGoogleSubject("google-sub-123")).thenReturn(Optional.empty());
        when(userRepository.findByEmailIgnoreCase("Ana@Gmail.com")).thenReturn(Optional.of(existing));
        when(userRepository.save(existing)).thenReturn(existing);
        when(authService.openSession(existing)).thenReturn(session);

        service.authenticate(CREDENTIAL);

        assertEquals("google-sub-123", existing.getGoogleSubject());
        assertEquals("hash", existing.getPasswordHash());
    }

    @Test
    @DisplayName("e-mail novo cria a conta sem senha, com username gerado")
    void createsNewAccount() {
        when(verifier.verify(CREDENTIAL)).thenReturn(ANA);
        when(userRepository.findByGoogleSubject("google-sub-123")).thenReturn(Optional.empty());
        when(userRepository.findByEmailIgnoreCase("Ana@Gmail.com")).thenReturn(Optional.empty());
        when(usernameGenerator.fromEmail("Ana@Gmail.com")).thenReturn("ana");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(authService.openSession(any(User.class))).thenReturn(session);

        service.authenticate(CREDENTIAL);

        ArgumentCaptor<User> saved = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(saved.capture());
        assertEquals("ana@gmail.com", saved.getValue().getEmail());
        assertEquals("Ana Souza", saved.getValue().getName());
        assertEquals("ana", saved.getValue().getUsername());
        assertEquals("google-sub-123", saved.getValue().getGoogleSubject());
        assertNull(saved.getValue().getPasswordHash());
    }

    @Test
    @DisplayName("e-mail não verificado pelo Google é recusado")
    void rejectsUnverifiedEmail() {
        when(verifier.verify(CREDENTIAL))
            .thenReturn(new GoogleIdentity("google-sub-123", "ana@gmail.com", false, "Ana"));

        assertThrows(UnauthorizedException.class, () -> service.authenticate(CREDENTIAL));
        verify(authService, never()).openSession(any());
    }

    @Test
    @DisplayName("e-mail vinculado a outra conta Google não é tomado")
    void rejectsEmailLinkedToAnotherGoogleAccount() {
        when(verifier.verify(CREDENTIAL)).thenReturn(ANA);
        when(userRepository.findByGoogleSubject("google-sub-123")).thenReturn(Optional.empty());
        when(userRepository.findByEmailIgnoreCase("Ana@Gmail.com"))
            .thenReturn(Optional.of(user("ana@gmail.com", "another-sub")));

        assertThrows(ConflictException.class, () -> service.authenticate(CREDENTIAL));
        verify(authService, never()).openSession(any());
    }

    private User user(String email, String googleSubject) {
        User user = new User();
        user.setEmail(email);
        user.setName("Ana");
        user.setUsername("ana");
        user.setGoogleSubject(googleSubject);
        return user;
    }
}
