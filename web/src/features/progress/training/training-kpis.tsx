import { ChartColumn, Dumbbell, Flame } from "lucide-react";
import { SectionLabel } from "@/components/ui/section-label";
import { StatStrip, type StatItem } from "@/components/ui/stat-strip";
import type { Dashboard } from "@/contracts/analytics";
import { formatCount, formatKg } from "@/lib/format";
import styles from "../progress.module.css";

export const KPI_WEEKS = 8;

function kpis(dashboard: Dashboard): StatItem[] {
  const sessions = dashboard.weeks.reduce((sum, week) => sum + week.sessions, 0);
  const volume = dashboard.weeks.reduce((sum, week) => sum + week.volume, 0);
  const streak = dashboard.currentStreakWeeks;

  return [
    {
      id: "sessions",
      label: "Treinos",
      value: formatCount(sessions),
      meta: "registrados",
      icon: Dumbbell,
      tone: "workouts",
    },
    // em toneladas: "101,8" cabe na célula do celular, "101,8 mil kg" não
    {
      id: "volume",
      label: "Volume",
      value: formatKg(volume / 1000),
      unit: "t",
      meta: "levantadas",
      icon: ChartColumn,
      tone: "volume",
    },
    {
      id: "streak",
      label: "Sequência",
      value: formatCount(streak),
      unit: streak === 1 ? "semana" : "semanas",
      meta: "ativas seguidas",
      icon: Flame,
      tone: "streak",
    },
  ];
}

/** Os três números do topo da aba Treino, em tiles coloridos por métrica. */
export function TrainingKpis({ dashboard }: { dashboard: Dashboard }) {
  return (
    <section className={styles.section}>
      <SectionLabel>Últimas {KPI_WEEKS} semanas</SectionLabel>
      <StatStrip label={`Números das últimas ${KPI_WEEKS} semanas`} items={kpis(dashboard)} />
    </section>
  );
}
