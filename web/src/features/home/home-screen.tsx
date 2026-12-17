"use client";

import { ArrowRight, CalendarClock } from "lucide-react";
import { RecentPrsCard } from "@/components/home/recent-prs-card";
import { RecentWorkoutsCard } from "@/components/home/recent-workouts-card";
import { VolumeChartCard } from "@/components/home/volume-chart-card";
import { ButtonLink } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import { SectionLabel } from "@/components/ui/section-label";
import { Skeleton } from "@/components/ui/skeleton";
import { StatStrip } from "@/components/ui/stat-strip";
import { SurfaceCard } from "@/components/ui/surface-card";
import { dashboardSchema, type Dashboard } from "@/contracts/analytics";
import {
  completionSchema,
  completionSummarySchema,
  type Completion,
  type CompletionSummary,
} from "@/contracts/completion";
import { request } from "@/lib/http";
import { useResource } from "@/lib/use-resource";
import { currentWeekLabel, recentPrs, volumeChart, weeklyStats } from "./home-view-model";
import styles from "./home.module.css";

const RECENT_LIMIT = 5;
const TITLE = "Início";

type HomeData = {
  dashboard: Dashboard;
  summary: CompletionSummary;
  recent: Completion[];
};

async function loadHome(): Promise<HomeData> {
  const [dashboard, summary, recent] = await Promise.all([
    request({ url: "/api/dashboard", params: { weeks: 12 } }, dashboardSchema),
    request({ url: "/api/completions/summary" }, completionSummarySchema),
    request(
      { url: "/api/completions", params: { size: RECENT_LIMIT } },
      completionSchema.array(),
    ),
  ]);

  return { dashboard, summary, recent };
}

export function HomeScreen() {
  const { data, error, isLoading, reload } = useResource("home", loadHome);

  if (isLoading) {
    return (
      <div className={styles.screen}>
        <PageHeader title={TITLE} />
        <Skeleton lines={4} label="Carregando seu resumo…" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className={styles.screen}>
        <PageHeader title={TITLE} />
        <ErrorState message={error ?? "Não foi possível carregar."} onRetry={reload} />
      </div>
    );
  }

  const { dashboard, summary, recent } = data;

  return (
    <div className={styles.screen}>
      <PageHeader title={TITLE} meta={currentWeekLabel(dashboard)} />

      <div className={styles.columns}>
        {/* Coluna principal: o que fazer agora e o ritmo da semana. */}
        <div className={styles.column}>
          {dashboard.nextPlaylistId && dashboard.nextPlaylistName ? (
            <SurfaceCard className={styles.nextCard} aria-labelledby="next-plan-title">
              <div className={styles.nextCopy}>
                <span className={styles.nextLabel}>
                  <CalendarClock size={15} strokeWidth={2} aria-hidden="true" />
                  Próxima ficha sugerida
                </span>
                <h2 id="next-plan-title" className={styles.nextTitle}>
                  {dashboard.nextPlaylistName}
                </h2>
              </div>
              <ButtonLink href={`/train/playlists/${dashboard.nextPlaylistId}`} fullWidth>
                Abrir ficha
                <ArrowRight size={16} aria-hidden="true" />
              </ButtonLink>
            </SurfaceCard>
          ) : null}

          <section className={styles.section}>
            <SectionLabel>Esta semana</SectionLabel>
            <StatStrip label="Números da semana" items={weeklyStats(dashboard, summary)} />
          </section>

          <VolumeChartCard chart={volumeChart(dashboard)} />
        </div>

        {/* Coluna de registro: recordes e histórico. */}
        <div className={styles.column}>
          <RecentPrsCard sectionLabel="Recordes recentes" items={recentPrs(dashboard)} />
          <RecentWorkoutsCard items={recent} timezone={dashboard.timezone} />
        </div>
      </div>
    </div>
  );
}
