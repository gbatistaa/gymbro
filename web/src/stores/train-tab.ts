import { atom } from "jotai";

export type TrainTab = "plans" | "exercises";

/** Aba aberta na tela Treinar; sobrevive à ida e volta de uma ficha. */
export const trainTabAtom = atom<TrainTab>("plans");
