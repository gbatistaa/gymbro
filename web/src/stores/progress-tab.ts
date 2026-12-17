import { atom } from "jotai";

export type ProgressTab = "training" | "bio";

/** Aba aberta em Progresso; sobrevive à ida e volta de `/bioimpedance`. */
export const progressTabAtom = atom<ProgressTab>("training");
