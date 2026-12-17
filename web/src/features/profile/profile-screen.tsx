"use client";

import { CalendarCheck, ClipboardList, Dumbbell, LogOut, Pencil } from "lucide-react";
import { useSetAtom } from "jotai";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataRow } from "@/components/ui/data-row";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import { SectionLabel } from "@/components/ui/section-label";
import { Skeleton } from "@/components/ui/skeleton";
import { StatStrip } from "@/components/ui/stat-strip";
import { SurfaceCard } from "@/components/ui/surface-card";
import { userSummarySchema, type UserSummary } from "@/contracts/auth";
import { completionSummarySchema, type CompletionSummary } from "@/contracts/completion";
import { playlistSummarySchema } from "@/contracts/playlist";
import type { ProfilePhoto } from "@/contracts/user";
import { logout } from "@/features/auth/api";
import { formatCount, formatDate } from "@/lib/format";
import { clearCachedPhoto } from "@/lib/profile-photo-cache";
import { request } from "@/lib/http";
import { notifySuccess } from "@/lib/notify";
import { useResource } from "@/lib/use-resource";
import { sessionAtom } from "@/stores/session";
import { EditProfileDialog } from "./edit-profile-dialog";
import { fetchProfilePhoto } from "./photo-api";
import { ProfilePhotoEditor } from "./profile-photo-editor";
import styles from "./profile.module.css";

type ProfileData = {
  user: UserSummary;
  photo: ProfilePhoto | null;
  summary: CompletionSummary;
  planCount: number;
};

async function loadProfile(): Promise<ProfileData> {
  const [user, photo, summary, plans] = await Promise.all([
    request({ url: "/api/users/me" }, userSummarySchema),
    fetchProfilePhoto(),
    request({ url: "/api/completions/summary" }, completionSummarySchema),
    request({ url: "/api/playlists" }, playlistSummarySchema.array()),
  ]);

  return { user, photo, summary, planCount: plans.length };
}

const TITLE = "Perfil";

export function ProfileScreen() {
  const router = useRouter();
  const setSession = useSetAtom(sessionAtom);
  const { data, error, isLoading, reload } = useResource("profile", loadProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingLogout, setIsConfirmingLogout] = useState(false);

  if (isLoading) {
    return (
      <div className={styles.screen}>
        <PageHeader title={TITLE} />
        <Skeleton lines={5} label="Carregando seu perfil…" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className={styles.screen}>
        <PageHeader title={TITLE} />
        <ErrorState
          message={error ?? "Não foi possível carregar o perfil."}
          onRetry={reload}
        />
      </div>
    );
  }

  const { user, photo, summary, planCount } = data;
  const memberSince = formatDate(user.createdAt, user.timezone);

  function handleSaved(saved: UserSummary) {
    setSession((current) => (current ? { ...current, user: saved } : current));
    setIsEditing(false);
    notifySuccess("Informações atualizadas.");
    reload();
  }

  /** Encerra a sessão e troca de tela; chamado só depois da animação de sucesso do modal. */
  function leaveSession() {
    setSession(null);
    clearCachedPhoto();
    router.replace("/signin");
  }

  return (
    <div className={styles.screen}>
      <PageHeader title={TITLE} />

      <SurfaceCard className={styles.hero} aria-label="Seu perfil">
        <ProfilePhotoEditor name={user.name} initialPhoto={photo}>
          <div className={styles.identity}>
            <p className={styles.name}>{user.name}</p>
            <p className={styles.username}>@{user.username}</p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            className={styles.editButton}
            aria-label="Editar informações"
            onClick={() => setIsEditing(true)}
          >
            <Pencil size={16} strokeWidth={1.75} aria-hidden="true" />
            Editar
          </Button>
        </ProfilePhotoEditor>
      </SurfaceCard>

      <section className={styles.section} aria-label="Seus números">
        <SectionLabel>Resumo de atividade</SectionLabel>
        <StatStrip
          label="Resumo de atividade"
          items={[
            {
              id: "total",
              label: "Treinos",
              value: formatCount(summary.totalCount),
              meta: "no total",
              icon: Dumbbell,
              tone: "workouts",
            },
            {
              id: "week",
              label: "Semana",
              value: formatCount(summary.thisWeekCount),
              meta: "treinos",
              icon: CalendarCheck,
              tone: "streak",
            },
            {
              id: "plans",
              label: "Fichas",
              value: formatCount(planCount),
              meta: "ativas",
              icon: ClipboardList,
              tone: "volume",
            },
          ]}
        />
      </section>

      <section className={styles.section}>
        <SectionLabel>Dados da conta</SectionLabel>
        <SurfaceCard as="div" variant="list">
          <DataRow variant="text" label="Nome completo" value={user.name} />
          <DataRow variant="text" label="Usuário" value={`@${user.username}`} />
          <DataRow variant="text" label="E-mail" value={user.email} />
          <DataRow variant="text" label="Membro desde" value={memberSince} />
        </SurfaceCard>
      </section>

      <section className={styles.section}>
        <SectionLabel>Sessão</SectionLabel>
        <Button
          variant="secondary"
          className={styles.logoutButton}
          fullWidth
          onClick={() => setIsConfirmingLogout(true)}
        >
          <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
          Sair da conta
        </Button>
      </section>

      {isConfirmingLogout ? (
        <ConfirmDialog
          title="Sair da conta?"
          description="Você precisará entrar de novo para acessar seu caderno de treinos."
          confirmLabel="Sair"
          pendingLabel="Saindo"
          successLabel="Até logo"
          keepSuccess
          onConfirm={logout}
          onConfirmed={leaveSession}
          onError={leaveSession}
          onCancel={() => setIsConfirmingLogout(false)}
        />
      ) : null}

      {isEditing ? (
        <EditProfileDialog
          user={user}
          onSaved={handleSaved}
          onClose={() => setIsEditing(false)}
        />
      ) : null}
    </div>
  );
}
