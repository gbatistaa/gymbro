"use client";

import { ActionFace } from "@/components/ui/action-face";
import { useAsyncAction } from "@/lib/use-async-action";
import { useSetAtom } from "jotai";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { googleCredentialSchema } from "@/contracts/auth";
import { env } from "@/lib/env";
import { notifyApiError, notifyValidation } from "@/lib/notify";
import { useElementWidth } from "@/lib/use-element-width";
import { sessionAtom } from "@/stores/session";
import { loginWithGoogle } from "../api";
import styles from "../components/auth.module.css";
import { GoogleLogo } from "./google-logo";
import {
  GOOGLE_BUTTON_HEIGHT,
  GOOGLE_IDENTITY_SCRIPT,
  initializeGoogleIdentity,
  renderGoogleButton,
  type GoogleAuthMode,
} from "./google-identity";

type GoogleSignInProps = {
  mode: GoogleAuthMode;
  destination: string;
};

/** Botão "Continuar com Google" + divisor. Some sem `NEXT_PUBLIC_GOOGLE_CLIENT_ID`. */
export function GoogleSignIn({ mode, destination }: GoogleSignInProps) {
  const clientId = env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  if (!clientId) return null;

  return (
    <>
      <GoogleButton clientId={clientId} mode={mode} destination={destination} />
      <p className={styles.divider}>
        <span>ou com e-mail</span>
      </p>
    </>
  );
}

const BUTTON_HEIGHT = 48;
const LABELS: Record<GoogleAuthMode, string> = {
  signin: "Entrar com Google",
  signup: "Criar conta com Google",
};

type ScriptStatus = "loading" | "ready" | "failed";

type GoogleButtonProps = GoogleSignInProps & {
  clientId: string;
};

function GoogleButton({ clientId, mode, destination }: GoogleButtonProps) {
  const router = useRouter();
  const setSession = useSetAtom(sessionAtom);
  const [scriptStatus, setScriptStatus] = useState<ScriptStatus>("loading");
  const { state, isBusy: isSubmitting, run } = useAsyncAction({ keepSuccess: true });
  const [overlayScale, setOverlayScale] = useState<{ x: number; y: number } | null>(null);
  const [measureRef, width] = useElementWidth<HTMLDivElement>();
  const slotRef = useRef<HTMLDivElement>(null);

  async function handleCredential(response: unknown) {
    const parsed = googleCredentialSchema.safeParse(response);
    if (!parsed.success) {
      notifyValidation(parsed.error);
      return;
    }

    void run(() => loginWithGoogle(parsed.data), {
      onSuccess: (user) => {
        setSession({ user });
        router.replace(destination);
      },
      onError: notifyApiError,
    });
  }

  // onReady roda no carregamento do script e a cada nova montagem com ele já carregado
  function handleScriptReady() {
    const initialized = initializeGoogleIdentity(clientId, mode, (response) => {
      void handleCredential(response);
    });
    setScriptStatus(initialized ? "ready" : "failed");
  }

  useEffect(() => {
    if (scriptStatus !== "ready" || !slotRef.current || width === 0) return;
    const renderedWidth = renderGoogleButton(slotRef.current, mode, width);
    // o iframe tem tamanho fixo: estica até cobrir o botão visível, para todo ele ser clicável
    setOverlayScale({ x: width / renderedWidth, y: BUTTON_HEIGHT / GOOGLE_BUTTON_HEIGHT });
  }, [scriptStatus, mode, width]);

  const isReady = scriptStatus === "ready" && overlayScale !== null;

  return (
    <div ref={measureRef} className={styles.google} aria-busy={isSubmitting}>
      <Script
        src={GOOGLE_IDENTITY_SCRIPT}
        strategy="afterInteractive"
        onReady={handleScriptReady}
        onError={() => setScriptStatus("failed")}
      />

      <div className={styles.googleButton} data-ready={isReady && !isSubmitting ? "" : undefined}>
        <span className={styles.googleFace} aria-hidden="true">
          <ActionFace state={state} pendingLabel="Entrando com Google" successLabel="Tudo certo">
            <GoogleLogo />
            {LABELS[mode]}
          </ActionFace>
        </span>
        {/* botão oficial do Google, invisível: recebe o clique e entrega o ID token */}
        <div
          ref={slotRef}
          className={styles.googleOverlay}
          style={
            overlayScale
              ? { transform: `scale(${overlayScale.x}, ${overlayScale.y})` }
              : undefined
          }
        />
      </div>

      {scriptStatus === "failed" ? (
        <p className={styles.googleStatus} role="alert">
          Não foi possível carregar o login com Google. Verifique sua conexão ou use o e-mail.
        </p>
      ) : null}
    </div>
  );
}
