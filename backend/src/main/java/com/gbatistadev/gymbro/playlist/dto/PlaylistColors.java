package com.gbatistadev.gymbro.playlist.dto;

import java.util.Locale;

/** Formato aceito para a cor da ficha; gravada sempre em maiúsculas, como exige o banco. */
public final class PlaylistColors {
    public static final String HEX_COLOR = "^#[0-9A-Fa-f]{6}$";

    private PlaylistColors() {
    }

    public static String normalize(String color) {
        return color == null ? null : color.toUpperCase(Locale.ROOT);
    }
}
