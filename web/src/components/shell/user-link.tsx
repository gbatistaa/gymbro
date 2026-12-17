"use client";

import { useAtomValue } from "jotai";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { initialsOf } from "@/lib/initials";
import { clearCachedPhoto } from "@/lib/profile-photo-cache";
import { profilePhotoAtom } from "@/stores/profile-photo";
import { sessionAtom } from "@/stores/session";
import styles from "./shell.module.css";

const AVATAR_SIZE = 32;

type UserLinkProps = {
  className?: string;
};

/** Handle mono `@username` + avatar de 32px que leva ao perfil. */
export function UserLink({ className }: UserLinkProps) {
  const user = useAtomValue(sessionAtom)?.user;
  const photo = useAtomValue(profilePhotoAtom);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const visiblePhotoUrl = photo && photo.url !== failedUrl ? photo.url : null;

  return (
    <Link
      href="/profile"
      className={[styles.userLink, className].filter(Boolean).join(" ")}
      aria-label="Abrir perfil"
    >
      {user?.username ? <span className={styles.userHandle}>@{user.username}</span> : null}
      <span className={styles.avatarCircle}>
        {visiblePhotoUrl ? (
          <Image
            src={visiblePhotoUrl}
            alt=""
            width={AVATAR_SIZE}
            height={AVATAR_SIZE}
            // link assinado e temporário do bucket; GIF precisa chegar intacto para animar
            unoptimized
            className={styles.avatarCircleImage}
            onError={() => {
              clearCachedPhoto();
              setFailedUrl(visiblePhotoUrl);
            }}
          />
        ) : (
          initialsOf(user?.name)
        )}
      </span>
    </Link>
  );
}
