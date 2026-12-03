/**
 * Superfície mínima do Google Identity Services (GIS) usada pelo PWA. O SDK não publica tipos; a
 * resposta do callback chega como `unknown` e é validada com Zod por quem a recebe.
 *
 * Referência: https://developers.google.com/identity/gsi/web/reference/js-reference
 */
export const GOOGLE_IDENTITY_SCRIPT = "https://accounts.google.com/gsi/client";

export type GoogleAuthMode = "signin" | "signup";

type GoogleIdConfiguration = {
  client_id: string;
  callback: (response: unknown) => void;
  context: GoogleAuthMode;
  ux_mode: "popup";
  itp_support: boolean;
};

type GoogleButtonConfiguration = {
  type: "standard";
  theme: "filled_black";
  size: "large";
  text: "signin_with" | "signup_with";
  shape: "rectangular";
  logo_alignment: "left";
  width: number;
  locale: string;
};

type GoogleIdentityServices = {
  accounts: {
    id: {
      initialize: (configuration: GoogleIdConfiguration) => void;
      renderButton: (parent: HTMLElement, configuration: GoogleButtonConfiguration) => void;
    };
  };
};

declare global {
  interface Window {
    google?: GoogleIdentityServices;
  }
}

// limites do próprio GIS para a largura do botão
const MIN_BUTTON_WIDTH = 200;
const MAX_BUTTON_WIDTH = 400;

export function initializeGoogleIdentity(
  clientId: string,
  mode: GoogleAuthMode,
  onCredential: (response: unknown) => void,
): boolean {
  const identity = window.google?.accounts.id;
  if (!identity) return false;

  identity.initialize({
    client_id: clientId,
    callback: onCredential,
    context: mode,
    ux_mode: "popup",
    itp_support: true,
  });
  return true;
}

// altura fixa do botão `size: "large"` do GIS
export const GOOGLE_BUTTON_HEIGHT = 40;

/** Desenha o botão oficial e devolve a largura real usada (o GIS limita entre 200 e 400px). */
export function renderGoogleButton(parent: HTMLElement, mode: GoogleAuthMode, width: number): number {
  const renderedWidth = Math.min(MAX_BUTTON_WIDTH, Math.max(MIN_BUTTON_WIDTH, width));
  window.google?.accounts.id.renderButton(parent, {
    type: "standard",
    theme: "filled_black",
    size: "large",
    text: mode === "signup" ? "signup_with" : "signin_with",
    shape: "rectangular",
    logo_alignment: "left",
    width: renderedWidth,
    locale: "pt-BR",
  });
  return renderedWidth;
}
