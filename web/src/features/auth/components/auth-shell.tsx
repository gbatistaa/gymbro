import type { ReactNode } from "react";
import styles from "./auth.module.css";

/**
 * Página editorial sobre `canvas`: no desktop, manifesto à esquerda e formulário à direita,
 * divididos por uma régua vertical; no mobile, wordmark e formulário direto, sem caixa.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className={styles.page}>
      <div className={styles.frame}>
        <header className={styles.brandRail}>
          <span className={styles.wordmark}>GYMBRO</span>

          <p className={styles.statement}>
            Registre a série.
            <span>Decida a próxima.</span>
          </p>

          <p className={styles.railMeta}>
            <span>PT-BR</span>
            <span>kg</span>
            <span>PWA</span>
          </p>
        </header>

        <section className={styles.panel}>{children}</section>
      </div>
    </main>
  );
}
