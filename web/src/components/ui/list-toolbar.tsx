import type { ReactNode } from "react";
import styles from "./ui.module.css";

type ListToolbarProps = {
  /** Resumo curto da lista, como a contagem de itens. */
  summary: ReactNode;
  action: ReactNode;
};

/** Linha acima de uma lista: resumo à esquerda, ação principal à direita. */
export function ListToolbar({ summary, action }: ListToolbarProps) {
  return (
    <div className={styles.listToolbar}>
      <p className={`${styles.listToolbarSummary} tabular-nums`}>{summary}</p>
      {action}
    </div>
  );
}
