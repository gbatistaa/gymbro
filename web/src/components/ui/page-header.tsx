import type { ReactNode } from "react";
import styles from "./ui.module.css";

type PageHeaderProps = {
  title: string;
  /** Linha curta sob o título, como o período ou uma contagem. */
  meta?: ReactNode;
};

/** Título da tela. O título nomeia o lugar; o contexto vai na linha de meta, não num kicker. */
export function PageHeader({ title, meta }: PageHeaderProps) {
  return (
    <header className={styles.pageHeader}>
      <h1 className={styles.pageTitle}>{title}</h1>
      {meta ? <p className={styles.pageMeta}>{meta}</p> : null}
    </header>
  );
}
