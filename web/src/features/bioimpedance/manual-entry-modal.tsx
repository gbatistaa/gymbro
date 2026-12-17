"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { Bioimpedance, BioimpedancePayload } from "@/contracts/bioimpedance";
import { useAsyncAction } from "@/lib/use-async-action";
import { createMeasurement } from "./api";
import { emptyFormValues } from "./form-values";
import { MeasurementForm } from "./measurement-form";
import { notifyBioimpedanceError } from "./notify-bioimpedance-error";

const FORM_ID = "manual-measurement-form";

type ManualEntryModalProps = {
  timeZone: string;
  onCreated: (measurement: Bioimpedance) => void;
  onClose: () => void;
};

export function ManualEntryModal({ timeZone, onCreated, onClose }: ManualEntryModalProps) {
  const [initialValues] = useState(() => emptyFormValues(timeZone));
  const { state, isBusy, run } = useAsyncAction();

  function save(payload: BioimpedancePayload) {
    void run(() => createMeasurement(payload), {
      onSuccess: onCreated,
      onError: notifyBioimpedanceError,
    });
  }

  return (
    <Modal
      title="Nova medição"
      description="Digite os valores do seu laudo de bioimpedância. Gordura corporal e massa muscular são obrigatórias."
      size="large"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isBusy}>
            Cancelar
          </Button>
          <Button type="submit" form={FORM_ID} action={{ state, pendingLabel: "Salvando", successLabel: "Medição salva" }}>
            Salvar medição
          </Button>
        </>
      }
    >
      <MeasurementForm
        formId={FORM_ID}
        timeZone={timeZone}
        initialValues={initialValues}
        isDisabled={isBusy}
        onSubmit={save}
      />
    </Modal>
  );
}
