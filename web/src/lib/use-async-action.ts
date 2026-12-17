"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type ActionState = "idle" | "pending" | "success" | "error";

/** Tempo com o botão em "sucesso" antes de fechar o modal ou trocar de tela. */
const SUCCESS_HOLD_MS = 900;
/** Tempo com o botão em "erro" antes de voltar ao rótulo original. */
const ERROR_HOLD_MS = 2000;

type ActionHandlers<T> = {
  /** Roda depois que a animação de sucesso foi vista. */
  onSuccess: (result: T) => void;
  onError: (failure: unknown) => void;
};

type AsyncActionOptions = {
  /** Mantém o sucesso na tela: para ações que terminam trocando de rota. */
  keepSuccess?: boolean;
};

export type AsyncAction = {
  state: ActionState;
  /** Em andamento ou exibindo o sucesso: não aceita novo disparo. */
  isBusy: boolean;
  run: <T>(work: () => Promise<T>, handlers: ActionHandlers<T>) => Promise<void>;
};

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

export function useAsyncAction({ keepSuccess = false }: AsyncActionOptions = {}): AsyncAction {
  const [state, setState] = useState<ActionState>("idle");
  const isRunning = useRef(false);
  const errorTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(errorTimer.current), []);

  const run = useCallback(
    async <T,>(work: () => Promise<T>, { onSuccess, onError }: ActionHandlers<T>): Promise<void> => {
      if (isRunning.current) return;
      isRunning.current = true;
      clearTimeout(errorTimer.current);
      setState("pending");

      let result: T;
      try {
        result = await work();
      } catch (failure) {
        isRunning.current = false;
        setState("error");
        errorTimer.current = setTimeout(() => setState("idle"), ERROR_HOLD_MS);
        onError(failure);
        return;
      }

      setState("success");
      await wait(SUCCESS_HOLD_MS);
      onSuccess(result);
      if (!keepSuccess) {
        isRunning.current = false;
        setState("idle");
      }
    },
    [keepSuccess],
  );

  return { state, isBusy: state === "pending" || state === "success", run };
}
