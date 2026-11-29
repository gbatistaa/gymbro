package com.gbatistadev.gymbro.user;

import com.gbatistadev.gymbro.common.BaseEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Entity
@NoArgsConstructor
@Table(name = "users", uniqueConstraints = @UniqueConstraint(name = "uk_users_email", columnNames = "email"))
public class User extends BaseEntity {
    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false, length = 30)
    private String username;

    // nulo em conta criada pelo Google: ela só entra pelo Google até definir uma senha
    @Column(name = "password_hash")
    private String passwordHash;

    // claim `sub` do ID token do Google; estável mesmo se o e-mail da conta Google mudar
    @Column(name = "google_subject", unique = true)
    private String googleSubject;

    // default do domínio: o app nasce em PT-BR e o usuário troca no perfil se precisar
    @Column(nullable = false)
    private String timezone = "America/Sao_Paulo";
}
