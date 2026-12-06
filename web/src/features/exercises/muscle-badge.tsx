import { DotLabel } from "@/components/ui/color-dot";
import { muscleColor } from "./muscle-groups";

type MuscleBadgeProps = {
  muscle: string;
};

/** Nome do grupo muscular com o ponto na cor fixa do grupo. */
export function MuscleBadge({ muscle }: MuscleBadgeProps) {
  return <DotLabel color={muscleColor(muscle)}>{muscle}</DotLabel>;
}
