package com.gbatistadev.gymbro.playlist.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import static com.gbatistadev.gymbro.playlist.dto.PlaylistColors.HEX_COLOR;

public record UpdatePlaylistRequest(
    @NotBlank(message = "Name is required")
    @Size(max = 120, message = "Name must have at most 120 characters")
    String name,

    @Size(max = 500, message = "Description must have at most 500 characters")
    String description,

    @Pattern(regexp = HEX_COLOR, message = "Color must be a hex value like #4ADE80")
    String color
) {}
