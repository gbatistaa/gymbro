import type { CssVariables } from "@/lib/css-variables";
import styles from "./plans.module.css";

type PlanColorMarkProps = {
  /** Hex da cor da ficha; ausente usa o tom neutro da régua. */
  color?: string | null;
};

/** Filete vertical que identifica a ficha ao lado do nome. Nunca sozinho, sempre com o título. */
export function PlanColorMark({ color }: PlanColorMarkProps) {
  const style: CssVariables | undefined = color ? { "--plan-color": color } : undefined;
  return <span className={styles.planColorMark} style={style} aria-hidden="true" />;
}
