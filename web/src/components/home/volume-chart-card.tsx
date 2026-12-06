import type { CSSProperties } from "react";
import { SectionHeader } from "@/components/ui/section-header";
import { SurfaceCard } from "@/components/ui/surface-card";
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

type AverageStyle = CSSProperties & { "--average": string };

function barClass(bar: VolumeBar): string {
  if (bar.heightPercent === 0) return styles.barEmpty;
  return bar.isCurrent ? styles.barCurrent : styles.barPast;
}

export function VolumeChartCard({ chart }: { chart: VolumeChart }) {
  const averageStyle: AverageStyle = { "--average": String(chart.averagePosition) };

  return (
    <section className={styles.section}>
      <SectionHeader>{chart.sectionLabel}</SectionHeader>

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

          {chart.bars.map((bar) => (
            <div
              key={bar.id}
              className={`${styles.bar} ${barClass(bar)}`}
              style={{ height: `${Math.max(bar.heightPercent, 2)}%` }}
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
