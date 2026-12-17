import type { HTMLAttributes, ReactNode } from "react";
import styles from "./ui.module.css";

type SurfaceCardProps = HTMLAttributes<HTMLElement> & {
  as?: "section" | "article" | "div" | "ul";
  /** `list`: grupo de linhas que já trazem o próprio respiro vertical (DataRow, listas). */
  variant?: "padded" | "list";
  children: ReactNode;
};

export function SurfaceCard({
  as: Component = "section",
  variant = "padded",
  className,
  children,
  ...props
}: SurfaceCardProps) {
  return (
    <Component
      className={[
        styles.surfaceCard,
        variant === "list" ? styles.surfaceCardList : null,
        "bg-surface border-token radius-panel",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </Component>
  );
}
