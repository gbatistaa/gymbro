import type { Metadata } from "next";
import { PlanList } from "@/features/train/plan-list";

export const metadata: Metadata = {
  title: "Treinar",
};

// a tela só renderiza depois de o SessionGuard validar a sessão no cliente
export const instant = false;

export default function TrainPage() {
  return <PlanList />;
}
