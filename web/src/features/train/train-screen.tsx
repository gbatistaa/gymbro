"use client";

import { useAtom } from "jotai";
import { SegmentedControl, type SegmentedOption } from "@/components/ui/segmented-control";
import { ExerciseLibrary } from "@/features/exercises/exercise-library";
import { trainTabAtom, type TrainTab } from "@/stores/train-tab";
import { PlanList } from "./plan-list";
import styles from "./plans.module.css";

const TABS: readonly SegmentedOption<TrainTab>[] = [
  { value: "plans", label: "Fichas" },
  { value: "exercises", label: "Exercícios" },
];

/** Tela Treinar: fichas de treino e biblioteca de exercícios, em abas. */
export function TrainScreen() {
  const [tab, setTab] = useAtom(trainTabAtom);

  return (
    <div className={styles.screen}>
      <div className={styles.titleGroup}>
        <span className={styles.pageKicker}>Fichas e exercícios</span>
        <h1 className={styles.screenTitle}>Treinar</h1>
      </div>

      <SegmentedControl legend="Seção da tela Treinar" options={TABS} value={tab} onChange={setTab} />

      {tab === "plans" ? <PlanList /> : <ExerciseLibrary />}
    </div>
  );
}
