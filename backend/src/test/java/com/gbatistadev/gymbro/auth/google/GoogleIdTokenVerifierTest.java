package com.gbatistadev.gymbro.auth.google;

import com.gbatistadev.gymbro.errors.exceptions.BadRequestException;
import com.gbatistadev.gymbro.errors.exceptions.UnauthorizedException;
import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;
import com.nimbusds.jose.proc.SecurityContext;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;

import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;
import java.time.Instant;
import java.util.List;
import java.util.function.UnaryOperator;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DisplayName("GoogleIdTokenVerifier")
class GoogleIdTokenVerifierTest {
    private static final String CLIENT_ID = "gymbro-test.apps.googleusercontent.com";

    private static RSAKey googleKey;
    private static RSAKey attackerKey;

    @BeforeAll
    static void generateKeys() throws Exception {
        googleKey = rsaKey("google");
        attackerKey = rsaKey("attacker");
    }

    @Test
    @DisplayName("aceita token assinado pelo Google para este client ID")
    void acceptsValidToken() {
        GoogleIdentity identity = verifier(CLIENT_ID).verify(token(googleKey, claims -> claims));

        assertEquals("google-sub-123", identity.subject());
        assertEquals("ana@gmail.com", identity.email());
        assertTrue(identity.emailVerified());
        assertEquals("Ana Souza", identity.name());
    }

    @Test
    @DisplayName("recusa token emitido para outro client ID")
    void rejectsOtherAudience() {
        String token = token(googleKey, claims -> claims.audience(List.of("other-app")));

        assertThrows(UnauthorizedException.class, () -> verifier(CLIENT_ID).verify(token));
    }

    @Test
    @DisplayName("recusa token de outro emissor")
    void rejectsOtherIssuer() {
        String token = token(googleKey, claims -> claims.issuer("https://evil.example.com"));

        assertThrows(UnauthorizedException.class, () -> verifier(CLIENT_ID).verify(token));
    }

    @Test
    @DisplayName("recusa token expirado")
    void rejectsExpiredToken() {
        Instant past = Instant.now().minusSeconds(3600);
        String token = token(googleKey, claims -> claims.issuedAt(past.minusSeconds(60)).expiresAt(past));

        assertThrows(UnauthorizedException.class, () -> verifier(CLIENT_ID).verify(token));
    }

    @Test
    @DisplayName("recusa token assinado por chave que não é do Google")
    void rejectsForeignSignature() {
        String token = token(attackerKey, claims -> claims);

        assertThrows(UnauthorizedException.class, () -> verifier(CLIENT_ID).verify(token));
    }

    @Test
    @DisplayName("lê email_verified ausente como não verificado")
    void missingEmailVerifiedIsFalse() {
        String token = token(googleKey, claims -> claims.claims(map -> map.remove("email_verified")));

        assertFalse(verifier(CLIENT_ID).verify(token).emailVerified());
    }

    @Test
    @DisplayName("sem client ID configurado, o login com Google fica desligado")
    void disabledWithoutClientId() {
        String token = token(googleKey, claims -> claims);

        assertThrows(BadRequestException.class, () -> verifier(" ").verify(token));
    }

    private GoogleIdTokenVerifier verifier(String clientId) {
        NimbusJwtDecoder decoder = NimbusJwtDecoder.withPublicKey(publicKey(googleKey))
            .signatureAlgorithm(SignatureAlgorithm.RS256)
            .build();
        decoder.setJwtValidator(GoogleIdTokenVerifier.validator(clientId.trim()));
        return new GoogleIdTokenVerifier(clientId, decoder);
    }

    private static String token(RSAKey key, UnaryOperator<JwtClaimsSet.Builder> customize) {
        Instant now = Instant.now();
        JwtClaimsSet.Builder claims = JwtClaimsSet.builder()
            .issuer("https://accounts.google.com")
            .audience(List.of(CLIENT_ID))
            .subject("google-sub-123")
            .issuedAt(now)
            .expiresAt(now.plusSeconds(3600))
            .claim("email", "ana@gmail.com")
            .claim("email_verified", true)
            .claim("name", "Ana Souza");

        NimbusJwtEncoder encoder = new NimbusJwtEncoder(new ImmutableJWKSet<SecurityContext>(new JWKSet(key)));
        JwsHeader header = JwsHeader.with(SignatureAlgorithm.RS256).keyId(key.getKeyID()).build();
        return encoder.encode(JwtEncoderParameters.from(header, customize.apply(claims).build())).getTokenValue();
    }

    private static RSAKey rsaKey(String keyId) throws Exception {
        KeyPairGenerator generator = KeyPairGenerator.getInstance("RSA");
        generator.initialize(2048);
        KeyPair pair = generator.generateKeyPair();
        return new RSAKey.Builder((RSAPublicKey) pair.getPublic())
            .privateKey((RSAPrivateKey) pair.getPrivate())
            .keyID(keyId)
            .build();
    }

    private static RSAPublicKey publicKey(RSAKey key) {
        try {
            return key.toRSAPublicKey();
        } catch (com.nimbusds.jose.JOSEException e) {
            throw new IllegalStateException(e);
        }
    }
}
