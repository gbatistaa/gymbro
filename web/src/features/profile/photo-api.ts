import { z } from "zod";
import { profilePhotoSchema, type ProfilePhoto } from "@/contracts/user";
import { request, requestMaybe } from "@/lib/http";
import { clearCachedPhoto, withStableUrl } from "@/lib/profile-photo-cache";

const PHOTO_URL = "/api/users/me/photo";

/** Foto atual; `null` quando o usuário não tem foto (a API responde `204`). */
export async function fetchProfilePhoto(): Promise<ProfilePhoto | null> {
  return withStableUrl(await requestMaybe({ url: PHOTO_URL }, profilePhotoSchema));
}

/** Cria a foto na primeira vez e a substitui nas seguintes. */
export async function uploadProfilePhoto(file: File): Promise<ProfilePhoto> {
  const body = new FormData();
  body.append("file", file);

  const saved = await request({ method: "PUT", url: PHOTO_URL, data: body }, profilePhotoSchema);
  withStableUrl(saved);
  return saved;
}

export async function removeProfilePhoto(): Promise<void> {
  await requestMaybe({ method: "DELETE", url: PHOTO_URL }, z.unknown());
  clearCachedPhoto();
}
