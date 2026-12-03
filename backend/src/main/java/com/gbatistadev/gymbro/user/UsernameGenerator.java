package com.gbatistadev.gymbro.user;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Locale;
import java.util.UUID;

/**
 * Gera um username válido e livre a partir do e-mail, para contas criadas sem formulário (Google).
 * Segue a mesma regra do backfill da V12: parte local do e-mail, só caracteres do formato e sufixo
 * numérico em caso de colisão, sempre dentro de 30 caracteres.
 */
@Component
@RequiredArgsConstructor
public class UsernameGenerator {
    private static final int MIN_LENGTH = 3;
    private static final int MAX_LENGTH = 30;

    private final UserRepository repository;

    public String fromEmail(String email) {
        String base = baseFrom(email);
        String candidate = base;
        int suffix = 1;

        while (repository.existsByUsernameIgnoreCase(candidate)) {
            suffix++;
            String digits = Integer.toString(suffix);
            candidate = trimDots(base.substring(0, Math.min(base.length(), MAX_LENGTH - digits.length()))) + digits;
        }

        return candidate;
    }

    private String baseFrom(String email) {
        String localPart = email.split("@", 2)[0].toLowerCase(Locale.ROOT);
        String sanitized = trimDots(localPart
            .replaceAll("[^a-z0-9_.]", ".")
            .replaceAll("\\.{2,}", "."));
        String base = trimDots(sanitized.substring(0, Math.min(sanitized.length(), MAX_LENGTH)));

        // curto demais não é username válido: um trecho aleatório garante formato e unicidade provável
        if (base.length() < MIN_LENGTH) {
            return "user_" + UUID.randomUUID().toString().replace("-", "").substring(0, 6);
        }

        return base;
    }

    private String trimDots(String value) {
        return value.replaceAll("^\\.+|\\.+$", "");
    }
}
