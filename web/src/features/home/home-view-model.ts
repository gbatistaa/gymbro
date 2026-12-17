import { ChartColumn, Dumbbell, Flame, Scale } from "lucide-react";
import type { RecentPr } from "@/components/home/recent-prs-card";
import type { VolumeChart } from "@/components/home/volume-chart-card";
import type { StatItem } from "@/components/ui/stat-strip";
import type { Dashboard } from "@/contracts/analytics";
import type { CompletionSummary } from "@/contracts/completion";
import {
  formatCount,
  formatKg,
  formatRelative,
  formatShortDate,
  formatVolume,
} from "@/lib/format";

const PR_LIMIT = 5;

function signed(value: number): string {
  if (value > 0) return `+${formatKg(value)}`;
  if (value < 0) return `−${formatKg(Math.abs(value))}`;
  return formatKg(0);
}

function volumeStat(dashboard: Dashboard): StatItem {
  const current = dashboard.weeks.at(-1)?.volume ?? 0;
  const previous = dashboard.weeks.at(-2)?.volume ?? 0;
  const base: StatItem = {
    id: "volume",
    label: "Volume",
    value: formatCount(current),
    unit: "kg",
    icon: ChartColumn,
    tone: "volume",
  };

  if (previous <= 0) {
    return { ...base, meta: current > 0 ? "sem treino na sem. anterior" : "sem treino ainda" };
  }

  const change = current - previous;
  return {
    ...base,
    meta: `${signed(Math.round(change))} kg vs sem. anterior`,
    metaTone: change > 0 ? "positive" : undefined,
  };
}

/** Números da semana atual; o peso compara a primeira e a última medição da janela do painel. */
export function weeklyStats(dashboard: Dashboard, summary: CompletionSummary): StatItem[] {
  const workouts = dashboard.weeks.at(-1)?.sessions ?? summary.thisWeekCount;
  const streak = dashboard.currentStreakWeeks;
  const weightDelta = dashboard.weightDeltaKg;

  return [
    {
      id: "workouts",
      label: "Treinos",
      value: formatCount(workouts),
      meta: `${formatCount(summary.totalCount)} no total`,
      icon: Dumbbell,
      tone: "workouts",
    },
    volumeStat(dashboard),
    {
      id: "streak",
      label: "Sequência",
      value: formatCount(streak),
      unit: streak === 1 ? "semana" : "semanas",
      meta: streak > 0 ? "seguidas com treino" : "registre um treino para começar",
      icon: Flame,
      tone: "streak",
    },
    {
      id: "weight",
      label: "Peso corporal",
      value: weightDelta == null ? "—" : signed(weightDelta),
      unit: weightDelta == null ? undefined : "kg",
      meta:
        weightDelta == null
          ? "sem medições no período"
          : `em ${formatCount(dashboard.weeks.length)} semanas`,
      icon: Scale,
      tone: "body",
    },
  ];
}

export function volumeChart(dashboard: Dashboard): VolumeChart {
  const { weeks, timezone } = dashboard;
  const max = Math.max(0, ...weeks.map((week) => week.volume));
  const trainedWeeks = weeks.filter((week) => week.volume > 0);
  const average =
    trainedWeeks.length === 0
      ? 0
      : trainedWeeks.reduce((sum, week) => sum + week.volume, 0) / trainedWeeks.length;
  const lastIndex = weeks.length - 1;

  return {
    sectionLabel: "Volume semanal",
    title: `Últimas ${formatCount(weeks.length)} semanas`,
    averageLabel: "média",
    averageValue: formatCount(average),
    averageUnit: "kg",
    averagePosition: max > 0 ? average / max : 0,
    bars: weeks.map((week, index) => ({
      id: week.weekStart,
      weekLabel: formatShortDate(week.weekStart, timezone),
      volumeLabel: formatVolume(week.volume),
      heightPercent: max > 0 ? Math.round((week.volume / max) * 100) : 0,
      isCurrent: index === lastIndex,
    })),
    startLabel: weeks[0] ? formatShortDate(weeks[0].weekStart, timezone) : "",
    currentLabel: "esta semana",
  };
}

export function recentPrs(dashboard: Dashboard): RecentPr[] {
  return dashboard.recentPrs.slice(0, PR_LIMIT).map((pr) => ({
    id: pr.logId,
    exerciseName: pr.exerciseName,
    e1rmValue: `${formatKg(pr.e1rm)} kg`,
    relativeDate: formatRelative(pr.performedAt, dashboard.timezone),
    weight: pr.weight == null ? "—" : formatKg(pr.weight),
    repsUnit: pr.reps == null ? "kg" : `kg × ${formatCount(pr.reps)}`,
  }));
}

/** Semana atual do painel, ex.: `Semana de 30 de nov.`. */
export function currentWeekLabel(dashboard: Dashboard): string | null {
  const current = dashboard.weeks.at(-1);
  return current ? `Semana de ${formatShortDate(current.weekStart, dashboard.timezone)}` : null;
}
