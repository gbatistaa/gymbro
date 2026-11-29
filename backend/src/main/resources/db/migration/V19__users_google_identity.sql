-- Login com Google: a conta passa a poder existir sem senha local.
--
-- google_subject é o claim `sub` do ID token — o identificador estável da conta Google. O e-mail
-- pode mudar no Google; o `sub` não. Uma conta precisa de ao menos uma forma de entrar.
ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;

ALTER TABLE users ADD COLUMN google_subject VARCHAR(255);

ALTER TABLE users ADD CONSTRAINT uk_users_google_subject UNIQUE (google_subject);

ALTER TABLE users ADD CONSTRAINT ck_users_has_credential
    CHECK (password_hash IS NOT NULL OR google_subject IS NOT NULL);
