import Link from "next/link";
import styles from "./shell.module.css";
import { UserLink } from "./user-link";

/** Cabeçalho compacto do mobile; no desktop a sidebar assume marca e usuário. */
export function TopBar() {
  return (
    <header className={styles.topBar}>
      <div className={styles.topBarInner}>
        <Link href="/" className={styles.brandLink}>
          <span className={styles.brandWordmark}>
          <span className={styles.brandMark} aria-hidden="true">G</span>
          GYMBRO
        </span>
        </Link>
        <UserLink />
      </div>
    </header>
  );
}
