package com.gbatistadev.gymbro.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.io.Serializable;

/**
 * DTO for {@code POST /api/auth/google}. {@code credential} é o ID token (JWT) que o Google
 * Identity Services entrega ao PWA.
 */
public record GoogleLoginDto(
    @NotBlank(message = "Google credential is required")
    @Size(max = 4096, message = "Google credential is too long")
    String credential
) implements Serializable {}
