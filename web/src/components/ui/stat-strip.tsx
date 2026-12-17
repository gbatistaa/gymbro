import type { LucideIcon } from "lucide-react";
import type { CssVariables } from "@/lib/css-variables";
import styles from "./ui.module.css";

/** Cor fixa de cada métrica; a mesma em tile, gráfico e ícone (`--color-metric-*`). */
export type MetricTone = "workouts" | "volume" | "streak" | "body" | "record";

export type StatItem = {
  id: string;
  label: string;
  value: string;
  unit?: string;
  /** Contexto do número, como a comparação com o período anterior. */
  meta?: string;
  /** `positive` pinta a meta em `accent`: progresso, nunca decoração. */
  metaTone?: "positive";
  icon?: LucideIcon;
  tone?: MetricTone;
};

type StatStripProps = {
  items: readonly StatItem[];
  label: string;
};

function columnsClass(count: number): string {
  if (count === 3) return styles.statStripThree;
  if (count === 4) return styles.statStripFour;
  return "";
}

function toneStyle(tone: MetricTone | undefined): CssVariables | undefined {
  return tone ? { "--tile-color": `var(--color-metric-${tone})` } : undefined;
}

/** Grade de tiles: ícone na cor da métrica, rótulo, número grande e contexto. */
export function StatStrip({ items, label }: StatStripProps) {
  return (
    <dl className={`${styles.statStrip} ${columnsClass(items.length)}`} aria-label={label}>
      {items.map(({ id, label: itemLabel, value, unit, meta, metaTone, icon: Icon, tone }) => (
        <div key={id} className={styles.statCell} style={toneStyle(tone)}>
          <dt className={styles.statLabel}>
            {Icon ? (
              <span className={styles.statIcon} aria-hidden="true">
                <Icon size={15} strokeWidth={2} />
              </span>
            ) : null}
            {itemLabel}
          </dt>
          <dd className={styles.statFigure}>
            <span className={styles.statValue}>{value}</span>
            {unit ? <span className={styles.statUnit}>{unit}</span> : null}
          </dd>
          {meta ? (
            <dd
              className={[styles.statMeta, metaTone === "positive" ? styles.statMetaPositive : null]
                .filter(Boolean)
                .join(" ")}
            >
              {meta}
            </dd>
          ) : null}
        </div>
      ))}
    </dl>
  );
}
