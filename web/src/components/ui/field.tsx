import type { ComponentPropsWithRef, ReactNode } from "react";
import styles from "./ui.module.css";

type HintTone = "muted" | "info";

type FieldProps = Omit<ComponentPropsWithRef<"input">, "id"> & {
  id: string;
  label: string;
  hint?: string;
  /** `info` destaca a dica em azul, para um aviso que não é erro. */
  hintTone?: HintTone;
  error?: string;
  /** Controle de 48×48px dentro do campo, à direita (ex.: mostrar senha). */
  action?: ReactNode;
};

export function Field({
  id,
  label,
  hint,
  hintTone = "muted",
  error,
  action,
  className,
  "aria-describedby": describedBy,
  ...rest
}: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const description = [describedBy, hintId, errorId].filter(Boolean).join(" ");

  const input = (
    <input
      {...rest}
      id={id}
      className={[styles.input, action ? styles.inputWithAction : null, className]
        .filter(Boolean)
        .join(" ")}
      aria-invalid={error ? true : undefined}
      aria-describedby={description || undefined}
    />
  );

  return (
    <div className={styles.field}>
      <div className={styles.labelRow}>
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
        {hint ? (
          <span
            id={hintId}
            className={[styles.hint, hintTone === "info" ? styles.hintInfo : null]
              .filter(Boolean)
              .join(" ")}
          >
            {hint}
          </span>
        ) : null}
      </div>

      {action ? (
        <div className={styles.inputShell}>
          {input}
          <div className={styles.inputAction}>{action}</div>
        </div>
      ) : (
        input
      )}

      {error ? (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
