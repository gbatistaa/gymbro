import type { CSSProperties } from "react";

/** Estilo inline com variáveis CSS (`--nome`), tipado sem cast. */
export type CssVariables = CSSProperties & Record<`--${string}`, string>;
