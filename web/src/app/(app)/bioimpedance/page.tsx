import type { Metadata } from "next";
import { bioimpedancePageActionSchema } from "@/contracts/bioimpedance";
import { BioimpedanceScreen } from "@/features/bioimpedance/bioimpedance-screen";

export const metadata: Metadata = {
  title: "Bioimpedância",
};

// a tela só renderiza depois de o SessionGuard validar a sessão no cliente
export const instant = false;

type BioimpedancePageProps = {
  searchParams: Promise<{ acao?: string | string[] }>;
};

export default async function BioimpedancePage({ searchParams }: BioimpedancePageProps) {
  const { acao } = await searchParams;
  // valor desconhecido ou repetido: abre a tela sem fluxo nenhum
  const action = bioimpedancePageActionSchema.safeParse(acao);

  return <BioimpedanceScreen initialAction={action.success ? action.data : undefined} />;
}
