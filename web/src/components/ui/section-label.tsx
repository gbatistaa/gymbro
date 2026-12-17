import type { ReactNode } from "react";
import styles from "./ui.module.css";

type SectionLabelProps = {
  children: ReactNode;
  /** Nível do heading. `div` para rótulo sem valor de estrutura. */
  as?: "h2" | "h3" | "div";
  /** Ação compacta (link ou botão) alinhada à direita. */
  action?: ReactNode;
  className?: string;
};

/** Título de seção em caixa normal, com ação opcional à direita. O espaço separa as seções, não uma régua. */
export function SectionLabel({ children, as = "h2", action, className }: SectionLabelProps) {
  const Heading = as;

  return (
    <div className={[styles.sectionLabel, className].filter(Boolean).join(" ")}>
      <Heading className={styles.sectionLabelText}>{children}</Heading>
      {action ? <div className={styles.sectionLabelAction}>{action}</div> : null}
    </div>
  );
}
