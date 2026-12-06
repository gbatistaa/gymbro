import type { ReactNode } from "react";
import styles from "./ui.module.css";

type SectionHeaderProps = {
  children: ReactNode;
};

export function SectionHeader({ children }: SectionHeaderProps) {
  return (
    <h2 className={styles.sectionHeader}>
      <span className={styles.sectionHeaderTitleGroup}>
        <span className={`${styles.sectionHeaderText} text-muted`}>{children}</span>
      </span>
      <span className={styles.sectionHeaderRule} aria-hidden="true" />
    </h2>
  );
}
