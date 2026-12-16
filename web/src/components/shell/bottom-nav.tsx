"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_DESTINATIONS, isCurrentRoute } from "./navigation";
import styles from "./shell.module.css";

/** Barra inferior do mobile: 4 destinos, ativo marcado por traço superior de 2px. */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className={styles.bottomNav} aria-label="Navegação principal">
      <ul className={styles.bottomNavList}>
        {NAV_DESTINATIONS.map(({ href, label, icon: Icon, matchPrefixes }) => {
          const active = isCurrentRoute(pathname, matchPrefixes);

          return (
            <li key={href}>
              <Link
                href={href}
                className={[styles.bottomNavItem, active ? styles.navItemActive : null]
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
  );
}
