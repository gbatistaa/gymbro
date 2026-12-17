import { ActionFace } from "@/components/ui/action-face";
import type { ActionState } from "@/lib/use-async-action";
import styles from "./auth.module.css";

type AuthSubmitProps = {
  state: ActionState;
  idleLabel: string;
  pendingLabel: string;
  successLabel: string;
};

export function AuthSubmit({ state, idleLabel, pendingLabel, successLabel }: AuthSubmitProps) {
  const isBusy = state === "pending" || state === "success";

  return (
    <button
      className={styles.submit}
      type="submit"
      aria-busy={state === "pending" || undefined}
      aria-disabled={isBusy || undefined}
    >
      <ActionFace state={state} pendingLabel={pendingLabel} successLabel={successLabel}>
        {idleLabel}
      </ActionFace>
    </button>
  );
}
