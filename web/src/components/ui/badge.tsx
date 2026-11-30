import type { ReactNode } from "react";
import type { CssVariables } from "@/lib/css-variables";
import styles from "./ui.module.css";

type BadgeTone = "neutral" | "primary" | "info" | "strong";

type BadgeProps = {
  children: ReactNode;
  tone?: BadgeTone;
  /** Cor própria em hex (ex.: grupo muscular). Quando presente, substitui o `tone`. */
  color?: string;
  className?: string;
};

const TONE_CLASS: Record<BadgeTone, string> = {
  neutral: `${styles.badgeNeutral} text-muted`,
  primary: `${styles.badgePrimary} text-primary`,
  info: styles.badgeInfo,
  strong: `${styles.badgeTextStrong} text-text`,
};

export function Badge({ children, tone = "neutral", color, className }: BadgeProps) {
  const style: CssVariables | undefined = color ? { "--badge-color": color } : undefined;

  return (
    <span
      className={[
        styles.badge,
        "bg-surface-2 border-token",
        color ? styles.badgeColored : TONE_CLASS[tone],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      {children}
    </span>
  );
}
