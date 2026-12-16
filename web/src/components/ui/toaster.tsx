"use client";

import type { CssVariables } from "@/lib/css-variables";
import { Toaster as SonnerToaster } from "sonner";

const TOP_OFFSET = "calc(var(--safe-area-top) + 12px)";

const toasterStyle: CssVariables = {
  fontFamily: "var(--font-plex-sans), system-ui, sans-serif",
  "--normal-bg": "var(--color-surface)",
  "--normal-text": "var(--color-text-primary)",
  "--normal-border": "var(--color-border)",
  "--success-bg": "var(--color-surface)",
  "--success-text": "var(--color-text-primary)",
  "--success-border": "var(--color-accent)",
  "--error-bg": "var(--color-surface)",
  "--error-text": "var(--color-text-primary)",
  "--error-border": "var(--color-danger)",
};

/** Toasts sempre saem do topo, centralizados. Um toast por mensagem de erro. */
export function Toaster() {
  return (
    <SonnerToaster
      position="top-center"
      theme="dark"
      visibleToasts={6}
      offset={{ top: TOP_OFFSET }}
      mobileOffset={{ top: TOP_OFFSET }}
      style={toasterStyle}
    />
  );
}
