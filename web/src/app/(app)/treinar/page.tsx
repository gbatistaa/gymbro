import type { Metadata } from "next";
import { TrainScreen } from "@/features/train/train-screen";

export const metadata: Metadata = {
  title: "Treinar",
};

// a tela só renderiza depois de o SessionGuard validar a sessão no cliente
export const instant = false;

export default function TrainPage() {
  return <TrainScreen />;
}
