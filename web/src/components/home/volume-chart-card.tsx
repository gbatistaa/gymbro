import { SectionLabel } from "@/components/ui/section-label";
import { SurfaceCard } from "@/components/ui/surface-card";
import type { CssVariables } from "@/lib/css-variables";
import styles from "./home.module.css";

export type VolumeBar = {
  id: string;
  weekLabel: string;
  volumeLabel: string;
  /** 0–100, relative to the tallest week. */
  heightPercent: number;
  isCurrent: boolean;
};

export type VolumeChart = {
  sectionLabel: string;
  title: string;
  averageLabel: string;
  averageValue: string;
  averageUnit: string;
  /** 0–1, where the dashed average line sits. */
  averagePosition: number;
  bars: readonly VolumeBar[];
  startLabel: string;
  currentLabel: string;
};

function barClass(bar: VolumeBar): string {
  if (bar.heightPercent === 0) return styles.barEmpty;
  return bar.isCurrent ? styles.barCurrent : styles.barPast;
}

/** As barras crescem da base em sequência, uma vez, ao entrar na tela. */
function barStyle(bar: VolumeBar, index: number): CssVariables {
  return { height: `${Math.max(bar.heightPercent, 3)}%`, "--bar-delay": `${index * 30}ms` };
}

export function VolumeChartCard({ chart }: { chart: VolumeChart }) {
  const averageStyle: CssVariables = { "--average": String(chart.averagePosition) };

  return (
    <section className={styles.section}>
      <SectionLabel>{chart.sectionLabel}</SectionLabel>

      <SurfaceCard as="div" className={styles.chartCard}>
        <div className={styles.chartTopRow}>
          <h3 className={styles.chartTitle}>{chart.title}</h3>
          {chart.averagePosition > 0 ? (
            <p className={styles.chartAverage}>
              <span className={styles.averageSwatch} aria-hidden="true" />
              {chart.averageLabel}{" "}
              <span className={styles.chartAverageValue}>{chart.averageValue}</span>{" "}
              {chart.averageUnit}
            </p>
          ) : null}
        </div>

        <div
          className={styles.chartCanvas}
          role="img"
          aria-label={`Volume de treino nas últimas ${chart.bars.length} semanas`}
        >
          {chart.averagePosition > 0 ? (
            <div className={styles.averageLine} style={averageStyle} aria-hidden="true" />
          ) : null}

          {chart.bars.map((bar, index) => (
            <div
              key={bar.id}
              className={`${styles.bar} ${barClass(bar)}`}
              style={barStyle(bar, index)}
              title={`${bar.weekLabel}: ${bar.volumeLabel}`}
            />
          ))}
        </div>

        <div className={styles.chartAxis}>
          <span>{chart.startLabel}</span>
          <span className={styles.chartAxisCurrent}>{chart.currentLabel}</span>
        </div>
      </SurfaceCard>
    </section>
  );
}
