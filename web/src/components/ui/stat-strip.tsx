import styles from "./ui.module.css";

export type StatItem = {
  id: string;
  label: string;
  value: string;
  unit?: string;
  /** Contexto do número, como a comparação com o período anterior. */
  meta?: string;
  /** `positive` pinta a meta em `accent`: progresso, nunca decoração. */
  metaTone?: "positive";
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

/** Faixa de números com régua: rótulo, valor e contexto em cada célula. */
export function StatStrip({ items, label }: StatStripProps) {
  return (
    <dl className={`${styles.statStrip} ${columnsClass(items.length)}`} aria-label={label}>
      {items.map((item) => (
        <div key={item.id} className={styles.statCell}>
          <dt className={styles.statLabel}>{item.label}</dt>
          <dd className={styles.statFigure}>
            <span className={styles.statValue}>{item.value}</span>
            {item.unit ? <span className={styles.statUnit}>{item.unit}</span> : null}
          </dd>
          {item.meta ? (
            <dd
              className={[
                styles.statMeta,
                item.metaTone === "positive" ? styles.statMetaPositive : null,
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {item.meta}
            </dd>
          ) : null}
        </div>
      ))}
    </dl>
  );
}
