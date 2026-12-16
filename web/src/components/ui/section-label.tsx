import type { ReactNode } from "react";
import styles from "./ui.module.css";

type SectionLabelProps = {
  children: ReactNode;
  /** Nível do heading. `div` para rótulo sem valor de estrutura. */
  as?: "h2" | "h3" | "div";
  /** Ação compacta (link ou botão) alinhada à direita, depois da régua. */
  action?: ReactNode;
  className?: string;
};

/** Cabeçalho editorial de seção: label mono em caixa alta seguida de uma régua de 1px. */
export function SectionLabel({ children, as = "h2", action, className }: SectionLabelProps) {
  const Heading = as;

  return (
    <div className={[styles.sectionLabel, className].filter(Boolean).join(" ")}>
      <Heading className={styles.sectionLabelText}>{children}</Heading>
      <span className={styles.sectionLabelRule} aria-hidden="true" />
      {action ? <div className={styles.sectionLabelAction}>{action}</div> : null}
    </div>
  );
}
