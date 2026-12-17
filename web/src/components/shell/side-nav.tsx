"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_DESTINATIONS, isCurrentRoute } from "./navigation";
import styles from "./shell.module.css";
import { UserLink } from "./user-link";

/** Sidebar fixa do desktop (>= 960px): marca, 4 destinos e usuário no rodapé. */
export function SideNav() {
  const pathname = usePathname();

  return (
    <aside className={styles.sideNav}>
      <Link href="/" className={styles.brandLink}>
        <span className={styles.brandWordmark}>
          <span className={styles.brandMark} aria-hidden="true">G</span>
          GYMBRO
        </span>
      </Link>

      <nav aria-label="Navegação principal">
        <ul className={styles.sideNavList}>
          {NAV_DESTINATIONS.map(({ href, label, icon: Icon, matchPrefixes }) => {
            const active = isCurrentRoute(pathname, matchPrefixes);

            return (
              <li key={href}>
                <Link
                  href={href}
                  className={[styles.sideNavItem, active ? styles.navItemActive : null]
                    .filter(Boolean)
                    .join(" ")}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon
                    className={styles.navIcon}
                    size={20}
                    strokeWidth={active ? 2.25 : 1.75}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <UserLink className={styles.sideNavUser} />
    </aside>
  );
}
