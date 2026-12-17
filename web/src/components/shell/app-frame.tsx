import { Suspense, type ReactNode } from "react";
import { BottomNav } from "./bottom-nav";
import { ProfilePhotoLoader } from "./profile-photo-loader";
import { RouteTransition } from "./route-transition";
import { SessionGuard } from "./session-guard";
import styles from "./shell.module.css";
import { SideNav } from "./side-nav";
import { TopBar } from "./top-bar";

type AppFrameProps = {
  children: ReactNode;
};

/**
 * Casca autenticada. Mobile (< 960px): TopBar + BottomNav de 4 abas.
 * Desktop (>= 960px): sidebar fixa à esquerda e conteúdo de até 1040px.
 */
export function AppFrame({ children }: AppFrameProps) {
  return (
    <SessionGuard>
      <div className={`${styles.shell} bg-canvas text-strong`}>
        <a className={styles.skipLink} href="#conteudo">
          Pular para o conteúdo
        </a>

        <ProfilePhotoLoader />
        <TopBar />

        <Suspense fallback={null}>
          <SideNav />
        </Suspense>

        <main id="conteudo" className={styles.main} tabIndex={-1}>
          <RouteTransition>{children}</RouteTransition>
        </main>

        <Suspense fallback={null}>
          <BottomNav />
        </Suspense>
      </div>
    </SessionGuard>
  );
}
