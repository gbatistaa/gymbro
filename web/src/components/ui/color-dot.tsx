import type { ReactNode } from "react";
import type { CssVariables } from "@/lib/css-variables";
import styles from "./ui.module.css";

type ColorDotProps = {
  /** Hex da cor; ausente usa o tom neutro da régua. */
  color?: string | null;
};

/** Ponto de cor que identifica um grupo. Sempre acompanhado do nome, nunca sozinho. */
export function ColorDot({ color }: ColorDotProps) {
  const style: CssVariables | undefined = color ? { "--dot-color": color } : undefined;
  return <span className={styles.colorDot} style={style} aria-hidden="true" />;
}

type DotLabelProps = {
  color?: string | null;
  children: ReactNode;
};

/** Nome com o ponto de cor à esquerda, em texto neutro. */
export function DotLabel({ color, children }: DotLabelProps) {
  return (
    <span className={styles.dotLabel}>
      <ColorDot color={color} />
      {children}
    </span>
  );
}
