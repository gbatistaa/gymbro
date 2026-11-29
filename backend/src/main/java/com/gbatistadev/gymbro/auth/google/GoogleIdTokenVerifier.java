package com.gbatistadev.gymbro.auth.google;

import com.gbatistadev.gymbro.errors.exceptions.BadRequestException;
import com.gbatistadev.gymbro.errors.exceptions.UnauthorizedException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimNames;
import org.springframework.security.oauth2.jwt.JwtClaimValidator;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.Set;

/**
 * Verifica o ID token (campo {@code credential}) entregue pelo Google Identity Services ao PWA.
 *
 * <p>A assinatura é conferida com as chaves públicas do Google (JWKS, em cache pelo decoder); o
 * emissor precisa ser o Google e a audiência, o client ID deste app — sem isso, um token emitido
 * para outro site seria aceito aqui. Validade ({@code exp}/{@code nbf}) vem dos validadores padrão.
 */
@Component
public class GoogleIdTokenVerifier {
    static final String JWK_SET_URI = "https://www.googleapis.com/oauth2/v3/certs";
    static final Set<String> ISSUERS = Set.of("https://accounts.google.com", "accounts.google.com");

    private final String clientId;
    private final JwtDecoder decoder;

    @Autowired
    public GoogleIdTokenVerifier(@Value("${app.auth.google.client-id:}") String clientId) {
        this(clientId, googleDecoder(clientId.trim()));
    }

    /** Para testes: o decoder recebido já deve carregar {@link #validator(String)}. */
    GoogleIdTokenVerifier(String clientId, JwtDecoder decoder) {
        this.clientId = clientId.trim();
        this.decoder = decoder;
    }

    public GoogleIdentity verify(String credential) {
        if (clientId.isEmpty()) {
            throw new BadRequestException("GOOGLE_SIGN_IN_DISABLED", "Google sign-in is not configured");
        }

        Jwt jwt;
        try {
            jwt = decoder.decode(credential);
        } catch (JwtException e) {
            throw new UnauthorizedException("Invalid Google credential");
        }

        return new GoogleIdentity(
            jwt.getSubject(),
            jwt.getClaimAsString("email"),
            isTrue(jwt.getClaim("email_verified")),
            jwt.getClaimAsString("name"));
    }

    private static JwtDecoder googleDecoder(String clientId) {
        NimbusJwtDecoder decoder = NimbusJwtDecoder.withJwkSetUri(JWK_SET_URI)
            .jwsAlgorithm(SignatureAlgorithm.RS256)
            .build();
        decoder.setJwtValidator(validator(clientId));
        return decoder;
    }

    static OAuth2TokenValidator<Jwt> validator(String clientId) {
        OAuth2TokenValidator<Jwt> issuer = new JwtClaimValidator<Object>(
            JwtClaimNames.ISS, value -> value != null && ISSUERS.contains(value.toString()));
        OAuth2TokenValidator<Jwt> audience = new JwtClaimValidator<Object>(
            JwtClaimNames.AUD, value -> value instanceof Collection<?> audiences && audiences.contains(clientId));

        return new DelegatingOAuth2TokenValidator<>(JwtValidators.createDefault(), issuer, audience);
    }

    // o Google manda booleano; tokens antigos chegaram a mandar a string "true"
    private static boolean isTrue(Object claim) {
        return Boolean.TRUE.equals(claim) || "true".equals(claim);
    }
}
