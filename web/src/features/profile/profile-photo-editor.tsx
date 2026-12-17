"use client";

import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  PROFILE_PHOTO_TYPES,
  profilePhotoSourceSchema,
  type ProfilePhoto,
} from "@/contracts/user";
import { notifyErrors, notifyValidation } from "@/lib/notify";
import { cropToSquareFile, type CropArea } from "./crop-image";
import { PhotoCropper } from "./photo-cropper";
import { PhotoViewer } from "./photo-viewer";
import { ProfileAvatar } from "./profile-avatar";
import styles from "./profile.module.css";
import { useProfilePhoto } from "./use-profile-photo";

const ACCEPTED_TYPES = PROFILE_PHOTO_TYPES.join(",");

type ProfilePhotoEditorProps = {
  name: string;
  initialPhoto: ProfilePhoto | null;
  /** Identidade exibida ao lado do avatar. */
  children: ReactNode;
};

/**
 * Avatar do perfil. Sem foto, tocar abre o seletor de arquivos; com foto, abre a foto grande, de onde
 * se troca ou exclui (a exclusão pede confirmação). A imagem escolhida abre o recorte quadrado e só é
 * enviada quando o usuário salva.
 */
export function ProfilePhotoEditor({ name, initialPhoto, children }: ProfilePhotoEditorProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { photo, pending, isBusy, upload, remove, markImageFailed } =
    useProfilePhoto(initialPhoto);
  const [isViewing, setIsViewing] = useState(false);
  const [isConfirmingRemoval, setIsConfirmingRemoval] = useState(false);
  const [cropSourceUrl, setCropSourceUrl] = useState<string | null>(null);

  // libera a imagem escolhida quando o recorte fecha ou o componente sai da tela
  useEffect(() => {
    if (!cropSourceUrl) return;
    return () => URL.revokeObjectURL(cropSourceUrl);
  }, [cropSourceUrl]);

  function openFilePicker() {
    inputRef.current?.click();
  }

  function handleAvatarClick() {
    if (isBusy) return;
    if (photo) {
      setIsViewing(true);
    } else {
      openFilePicker();
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const candidate = event.target.files?.[0];
    // permite escolher o mesmo arquivo de novo depois de cancelar ou falhar
    event.target.value = "";
    if (!candidate) return;

    const parsed = profilePhotoSourceSchema.safeParse(candidate);
    if (!parsed.success) {
      notifyValidation(parsed.error);
      return;
    }
    setCropSourceUrl(URL.createObjectURL(parsed.data));
  }

  /** Recorta e envia; rejeita em caso de falha, já avisada ao usuário. */
  async function handleCropSave(area: CropArea): Promise<void> {
    if (!cropSourceUrl) throw new Error("no photo selected");

    const cropped = await cropToSquareFile(cropSourceUrl, area).catch(() => null);
    if (!cropped) {
      notifyErrors(["Não foi possível recortar a imagem. Escolha outra."]);
      throw new Error("photo crop failed");
    }
    if (!(await upload(cropped))) throw new Error("photo upload failed");
  }

  function handleViewerImageError() {
    setIsViewing(false);
    markImageFailed();
    notifyErrors(["Não foi possível carregar a foto de perfil."]);
  }

  return (
    <div className={styles.photoBlock}>
      <div className={styles.heroTop}>
        <div className={styles.avatarWrap}>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED_TYPES}
            className={styles.fileInput}
            disabled={isBusy}
            tabIndex={-1}
            aria-hidden="true"
            onChange={handleFileChange}
          />
          <ProfileAvatar
            name={name}
            photoUrl={photo?.url ?? null}
            isBusy={isBusy}
            isUploading={pending === "upload"}
            onClick={handleAvatarClick}
            onImageError={markImageFailed}
          />
        </div>
        {children}
      </div>

      {isViewing && photo ? (
        <PhotoViewer
          url={photo.url}
          isBusy={isBusy}
          onClose={() => setIsViewing(false)}
          onEdit={openFilePicker}
          onDelete={() => setIsConfirmingRemoval(true)}
          onImageError={handleViewerImageError}
        />
      ) : null}

      {cropSourceUrl ? (
        <PhotoCropper
          sourceUrl={cropSourceUrl}
          onSaved={() => setCropSourceUrl(null)}
          onCancel={() => setCropSourceUrl(null)}
          onSave={handleCropSave}
        />
      ) : null}

      {isConfirmingRemoval ? (
        <ConfirmDialog
          title="Remover foto de perfil?"
          description="Suas iniciais voltam a aparecer no lugar da foto."
          confirmLabel="Remover foto"
          pendingLabel="Removendo"
          successLabel="Removida"
          onConfirm={async () => {
            if (!(await remove())) throw new Error("profile photo removal failed");
          }}
          onConfirmed={() => {
            setIsViewing(false);
            setIsConfirmingRemoval(false);
          }}
          // o hook da foto já avisou o usuário
          onError={() => undefined}
          onCancel={() => setIsConfirmingRemoval(false)}
        />
      ) : null}
    </div>
  );
}
