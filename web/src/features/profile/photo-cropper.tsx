"use client";

import { useId, useState } from "react";
import Cropper, { type Area, type Point } from "react-easy-crop";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useAsyncAction } from "@/lib/use-async-action";
import styles from "./profile.module.css";

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.01;
const INITIAL_CROP: Point = { x: 0, y: 0 };

type PhotoCropperProps = {
  /** Object URL da imagem escolhida. */
  sourceUrl: string;
  /** Recorta e envia; rejeita em caso de falha. */
  onSave: (area: Area) => Promise<void>;
  /** Roda depois da animação de sucesso. */
  onSaved: () => void;
  onCancel: () => void;
};

/**
 * Recorte quadrado da foto escolhida: arraste para posicionar e use o controle (ou a pinça/roda do
 * mouse) para aproximar. Nada é enviado até tocar em "Salvar".
 */
export function PhotoCropper({ sourceUrl, onCancel, onSave, onSaved }: PhotoCropperProps) {
  const { state, isBusy, run } = useAsyncAction();
  const zoomId = useId();
  const [crop, setCrop] = useState<Point>(INITIAL_CROP);
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [area, setArea] = useState<Area | null>(null);

  return (
    <Modal
      title="Ajustar foto"
      description="Arraste e aproxime para enquadrar a foto."
      onClose={onCancel}
      footer={
        <>
          <Button variant="secondary" disabled={isBusy} onClick={onCancel}>
            Cancelar
          </Button>
          <Button
            action={{ state, pendingLabel: "Salvando", successLabel: "Foto salva" }}
            disabled={!area}
            onClick={() =>
              area && void run(() => onSave(area), { onSuccess: onSaved, onError: () => undefined })
            }
          >
            Salvar
          </Button>
        </>
      }
    >
      <div className={styles.cropStage}>
        <Cropper
          image={sourceUrl}
          crop={crop}
          zoom={zoom}
          minZoom={MIN_ZOOM}
          maxZoom={MAX_ZOOM}
          aspect={1}
          showGrid
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, croppedAreaPixels) => setArea(croppedAreaPixels)}
        />
      </div>

      <div className={styles.cropZoom}>
        <label htmlFor={zoomId} className={styles.cropZoomLabel}>
          Zoom
        </label>
        <input
          id={zoomId}
          type="range"
          min={MIN_ZOOM}
          max={MAX_ZOOM}
          step={ZOOM_STEP}
          value={zoom}
          className={styles.cropZoomInput}
          onChange={(event) => setZoom(event.target.valueAsNumber)}
        />
      </div>
    </Modal>
  );
}
