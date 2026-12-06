"use client";

import { LogOut, Pencil } from "lucide-react";
import { useSetAtom } from "jotai";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import { SectionLabel } from "@/components/ui/section-label";
import { Skeleton } from "@/components/ui/skeleton";
import { StatStrip } from "@/components/ui/stat-strip";
import { userSummarySchema, type UserSummary } from "@/contracts/auth";
import { completionSummarySchema, type CompletionSummary } from "@/contracts/completion";
import { playlistSummarySchema } from "@/contracts/playlist";
import type { ProfilePhoto } from "@/contracts/user";
import { logout } from "@/features/auth/api";
import { formatCount, formatDate } from "@/lib/format";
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

type DetailRowProps = {
  label: string;
  value: string;
};

function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div className={styles.detailRow}>
      <dt className={styles.detailLabel}>{label}</dt>
      <dd className={styles.detailValue}>{value}</dd>
    </div>
  );
}

export function ProfileScreen() {
  const router = useRouter();
  const setSession = useSetAtom(sessionAtom);
  const { data, error, isLoading, reload } = useResource("profile", loadProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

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

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      await logout();
    } finally {
      setSession(null);
      router.replace("/signin");
    }
  }

  return (
    <div className={styles.screen}>
      <PageHeader title={TITLE} />

      <section className={styles.hero} aria-label="Seu perfil">
        <ProfilePhotoEditor name={user.name} initialPhoto={photo}>
          <div className={styles.identity}>
            <p className={styles.name}>{user.name}</p>
            <p className={styles.username}>@{user.username}</p>
          </div>
        </ProfilePhotoEditor>

        <Button
          variant="secondary"
          fullWidth
          onClick={() => setIsEditing(true)}
        >
          <Pencil size={16} strokeWidth={1.75} aria-hidden="true" />
          Editar informações
        </Button>
      </section>

      <section className={styles.section} aria-label="Seus números">
        <SectionLabel>Resumo de atividade</SectionLabel>
        <StatStrip
          label="Resumo de atividade"
          items={[
            { id: "total", label: "Treinos feitos", value: formatCount(summary.totalCount) },
            { id: "week", label: "Esta semana", value: formatCount(summary.thisWeekCount) },
            { id: "plans", label: "Fichas ativas", value: formatCount(planCount) },
          ]}
        />
      </section>

      <section className={styles.section}>
        <SectionLabel>Dados da conta</SectionLabel>
        <dl className={styles.details}>
          <DetailRow label="Nome completo" value={user.name} />
          <DetailRow label="Usuário" value={`@${user.username}`} />
          <DetailRow label="E-mail" value={user.email} />
          <DetailRow label="Membro desde" value={memberSince} />
        </dl>
      </section>

      <section className={styles.section}>
        <SectionLabel>Sessão</SectionLabel>
        <Button
          variant="secondary"
          fullWidth
          isLoading={isLoggingOut}
          onClick={handleLogout}
        >
          <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
          Sair da conta
        </Button>
      </section>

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
