"use client";

import { useAsyncAction } from "@/lib/use-async-action";
import { Button } from "./button";
import { Modal } from "./modal";

type ConfirmDialogProps<T> = {
  title: string;
  description?: string;
  confirmLabel: string;
  pendingLabel: string;
  successLabel: string;
  cancelLabel?: string;
  /** Mantém o sucesso na tela: para confirmações que terminam trocando de rota. */
  keepSuccess?: boolean;
  /** A requisição; rejeitar leva o botão ao estado de erro. */
  onConfirm: () => Promise<T>;
  /** Roda depois da animação de sucesso. */
  onConfirmed: (result: T) => void;
  onError: (failure: unknown) => void;
  onCancel: () => void;
};

/** Confirmation for destructive actions. Render only while open; focus starts on cancel. */
export function ConfirmDialog<T>({
  title,
  description,
  confirmLabel,
  pendingLabel,
  successLabel,
  cancelLabel = "Cancelar",
  keepSuccess = false,
  onConfirm,
  onConfirmed,
  onError,
  onCancel,
}: ConfirmDialogProps<T>) {
  const { state, isBusy, run } = useAsyncAction({ keepSuccess });

  return (
    <Modal
      title={title}
      description={description}
      onClose={onCancel}
      footer={
        <>
          <Button autoFocus variant="secondary" onClick={onCancel} disabled={isBusy}>
            {cancelLabel}
          </Button>
          <Button
            variant="danger"
            action={{ state, pendingLabel, successLabel }}
            onClick={() => void run(onConfirm, { onSuccess: onConfirmed, onError })}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      {null}
    </Modal>
  );
}
