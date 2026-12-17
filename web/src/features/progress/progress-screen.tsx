"use client";

import { useAtom } from "jotai";
import { PageHeader } from "@/components/ui/page-header";
import { SegmentedControl, type SegmentedOption } from "@/components/ui/segmented-control";
import { BioProgress } from "./bio/bio-progress";
import { progressTabAtom, type ProgressTab } from "@/stores/progress-tab";
import styles from "./progress.module.css";
import { TrainingProgress } from "./training/training-progress";

const TABS: readonly SegmentedOption<ProgressTab>[] = [
  { value: "training", label: "Treino" },
  { value: "bio", label: "Bioimpedância" },
];

/** Painel de evolução, com uma aba para os treinos e outra para a composição corporal. */
export function ProgressScreen() {
  const [tab, setTab] = useAtom(progressTabAtom);

  return (
    <div className={styles.screen}>
      <PageHeader title="Progresso" />

      <SegmentedControl legend="Painel" options={TABS} value={tab} onChange={setTab} />

      <div key={tab} className="content-enter">
        {tab === "training" ? <TrainingProgress /> : <BioProgress />}
      </div>
    </div>
  );
}
