"use client";

import { useSetAtom } from "jotai";
import { useEffect } from "react";
import { readCachedPhoto } from "@/lib/profile-photo-cache";
import { profilePhotoAtom } from "@/stores/profile-photo";
import { fetchProfilePhoto } from "./photo-api";

/**
 * Carrega a foto do usuário no átomo compartilhado. Sem foto (ou falha ao buscar), a barra mostra
 * as iniciais: a foto é decorativa, então a falha não bloqueia a navegação.
 */
export function useLoadProfilePhoto(): void {
  const setPhoto = useSetAtom(profilePhotoAtom);

  useEffect(() => {
    let ignore = false;

    // exibe a foto guardada já no primeiro frame, sem esperar a API
    const cached = readCachedPhoto();
    if (cached) setPhoto(cached);

    fetchProfilePhoto().then(
      (loaded) => {
        if (!ignore) setPhoto(loaded);
      },
      () => {
        if (!ignore) setPhoto(readCachedPhoto());
      },
    );

    return () => {
      ignore = true;
    };
  }, [setPhoto]);
}
