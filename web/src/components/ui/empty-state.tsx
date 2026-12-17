import { CircleDashed, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { StateVisual } from "./state-visual";
import styles from "./ui.module.css";

type EmptyStateProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  /** Ícone do assunto da lista vazia (ficha, troféu, gráfico…). */
  icon?: LucideIcon;
};

export function EmptyState({ title, description, action, icon = CircleDashed }: EmptyStateProps) {
  return (
    <div className={styles.state} role="status">
      <StateVisual icon={icon} />
      <p className={styles.stateTitle}>{title}</p>
      {description ? <p className={styles.stateText}>{description}</p> : null}
      {action ? <div className={styles.stateAction}>{action}</div> : null}
    </div>
  );
}
