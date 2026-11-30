-- Exercício ganha uma descrição livre (execução, pegada, observações).
ALTER TABLE exercises ADD COLUMN description VARCHAR(500);

-- Cor da borda da ficha, escolhida pelo usuário. Hex `#RRGGBB`; NULL usa a borda padrão.
ALTER TABLE playlists ADD COLUMN color VARCHAR(7);

ALTER TABLE playlists ADD CONSTRAINT ck_playlists_color
    CHECK (color IS NULL OR color ~ '^#[0-9A-F]{6}$');
