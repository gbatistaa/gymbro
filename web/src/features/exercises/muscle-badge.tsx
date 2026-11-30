import { Badge } from "@/components/ui/badge";
import { muscleColor } from "./muscle-groups";

type MuscleBadgeProps = {
  muscle: string;
};

/** Nome do grupo muscular num badge com a cor fixa do grupo. */
export function MuscleBadge({ muscle }: MuscleBadgeProps) {
  return <Badge color={muscleColor(muscle)}>{muscle}</Badge>;
}
