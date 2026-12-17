"use client";

import { MoreHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./ui.module.css";

export type ActionMenuItem = {
  label: string;
  onSelect: () => void;
  tone?: "default" | "danger";
  /** Ação indisponível no momento (ex.: enquanto outra operação mexe no mesmo item). */
  disabled?: boolean;
};

type ActionMenuProps = {
  /** Rótulo acessível do botão, ex.: "Opções de Supino reto". */
  label: string;
  items: readonly ActionMenuItem[];
};

/** Botão "⋯" que abre uma lista de ações com rótulo; fecha com Esc ou clique fora. */
export function ActionMenu({ label, items }: ActionMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function closeOnOutside(event: PointerEvent) {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  function choose(item: ActionMenuItem) {
    setIsOpen(false);
    item.onSelect();
  }

  return (
    <div ref={containerRef} className={styles.actionMenu}>
      <button
        type="button"
        className={styles.actionMenuTrigger}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
      >
        <MoreHorizontal size={18} strokeWidth={1.75} aria-hidden="true" />
      </button>

      {isOpen ? (
        <div className={styles.actionMenuList} role="menu">
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              className={[
                styles.actionMenuItem,
                item.tone === "danger" ? styles.actionMenuItemDanger : null,
              ]
                .filter(Boolean)
                .join(" ")}
              disabled={item.disabled}
              onClick={() => choose(item)}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
