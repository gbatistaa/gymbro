import type { LucideIcon } from "lucide-react";
import styles from "./ui.module.css";

/** Ícone no centro de três anéis concêntricos; decorativo, a mensagem fica no texto ao lado. */
export function StateVisual({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <div className={styles.stateVisual} aria-hidden="true">
      <span className={styles.stateRing} />
      <span className={styles.stateRing} />
      <span className={styles.stateRing} />
      <Icon className={styles.stateIcon} size={28} strokeWidth={1.75} />
    </div>
  );
}
