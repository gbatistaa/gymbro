import type { Metadata } from "next";
import { ProgressScreen } from "@/features/progress/progress-screen";

export const metadata: Metadata = {
  title: "Progresso",
};

// a tela só renderiza depois de o SessionGuard validar a sessão no cliente
export const instant = false;

export default function ProgressPage() {
  return <ProgressScreen />;
}
