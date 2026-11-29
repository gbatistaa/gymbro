package com.gbatistadev.gymbro.auth.google;

/**
 * Identidade extraída de um ID token do Google já verificado (assinatura, emissor, audiência e
 * validade). {@code subject} é o identificador estável da conta Google.
 */
public record GoogleIdentity(String subject, String email, boolean emailVerified, String name) {}
