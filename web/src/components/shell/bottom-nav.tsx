"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CssVariables } from "@/lib/css-variables";
import { NAV_DESTINATIONS, isCurrentRoute } from "./navigation";
import styles from "./shell.module.css";

/** Barra inferior do mobile: 4 destinos; uma pílula desliza até o ativo. */
export function BottomNav() {
  const pathname = usePathname();
  const activeIndex = NAV_DESTINATIONS.findIndex(({ matchPrefixes }) =>
    isCurrentRoute(pathname, matchPrefixes),
  );
  const indicatorStyle: CssVariables = { "--active-index": String(Math.max(activeIndex, 0)) };

  return (
    <nav className={styles.bottomNav} aria-label="Navegação principal">
      <ul className={styles.bottomNavList} style={indicatorStyle}>
        {activeIndex >= 0 ? <li className={styles.bottomNavIndicator} aria-hidden="true" /> : null}
        {NAV_DESTINATIONS.map(({ href, label, icon: Icon }, index) => {
          const active = index === activeIndex;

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
                  size={22}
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
