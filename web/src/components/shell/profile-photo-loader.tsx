"use client";

import { useLoadProfilePhoto } from "@/features/profile/use-load-profile-photo";

/** Busca a foto do usuário uma única vez para todos os avatares da casca. */
export function ProfilePhotoLoader() {
  useLoadProfilePhoto();
  return null;
}
