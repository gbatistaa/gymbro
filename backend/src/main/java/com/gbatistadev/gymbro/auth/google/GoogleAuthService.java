package com.gbatistadev.gymbro.auth.google;

import com.gbatistadev.gymbro.auth.AuthService;
import com.gbatistadev.gymbro.auth.AuthSession;
import com.gbatistadev.gymbro.errors.exceptions.ConflictException;
import com.gbatistadev.gymbro.errors.exceptions.UnauthorizedException;
import com.gbatistadev.gymbro.user.User;
import com.gbatistadev.gymbro.user.UserRepository;
import com.gbatistadev.gymbro.user.UsernameGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

/**
 * Entrar e criar conta com Google são a mesma operação: o ID token identifica a pessoa, e a conta
 * é encontrada (pelo {@code sub}), vinculada (pelo e-mail) ou criada.
 *
 * <p>O vínculo por e-mail só acontece com {@code email_verified}: o Google atesta que a pessoa
 * controla aquele endereço, o mesmo que um link de confirmação provaria.
 */
@Service
@RequiredArgsConstructor
public class GoogleAuthService {
    private final GoogleIdTokenVerifier verifier;
    private final UserRepository userRepository;
    private final UsernameGenerator usernameGenerator;
    private final AuthService authService;

    @Transactional
    public AuthSession authenticate(String credential) {
        GoogleIdentity identity = verifier.verify(credential);
        if (!identity.emailVerified() || identity.email() == null || identity.subject() == null) {
            throw new UnauthorizedException("Google account email is not verified");
        }

        User user = userRepository.findByGoogleSubject(identity.subject())
            .orElseGet(() -> linkOrCreate(identity));

        return authService.openSession(user);
    }

    private User linkOrCreate(GoogleIdentity identity) {
        User user = userRepository.findByEmailIgnoreCase(identity.email())
            .orElseGet(() -> newUser(identity));

        // o e-mail já pertence a uma conta vinculada a outro Google: vincular de novo seria tomá-la
        if (user.getGoogleSubject() != null) {
            throw new ConflictException(
                "GOOGLE_ACCOUNT_MISMATCH", "This email is already linked to another Google account");
        }
        user.setGoogleSubject(identity.subject());

        return userRepository.save(user);
    }

    private User newUser(GoogleIdentity identity) {
        User user = new User();
        user.setEmail(identity.email().toLowerCase(Locale.ROOT));
        user.setName(displayName(identity));
        user.setUsername(usernameGenerator.fromEmail(identity.email()));
        return user;
    }

    private String displayName(GoogleIdentity identity) {
        String name = identity.name();
        return name == null || name.isBlank() ? identity.email().split("@", 2)[0] : name.trim();
    }
}
