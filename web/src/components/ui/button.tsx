import Link from "next/link";
import type { ComponentProps, ComponentPropsWithRef } from "react";
import type { ActionState } from "@/lib/use-async-action";
import { ActionFace } from "./action-face";
import styles from "./ui.module.css";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "default" | "sm" | "icon";

type ButtonAction = {
  state: ActionState;
  pendingLabel: string;
  successLabel: string;
};

type ButtonProps = ComponentPropsWithRef<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  /** Anima rótulo e ícone conforme a requisição disparada pelo botão. */
  action?: ButtonAction;
};

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
};

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: styles.buttonPrimary,
  secondary: styles.buttonSecondary,
  ghost: styles.buttonGhost,
  danger: styles.buttonDanger,
};

const SIZE_CLASS: Record<ButtonSize, string> = {
  default: "",
  sm: styles.buttonSm,
  icon: styles.buttonIcon,
};

export function Button({
  variant = "primary",
  size = "default",
  fullWidth = false,
  action,
  type = "button",
  className,
  disabled,
  children,
  onClick,
  ...rest
}: ButtonProps) {
  const isBusy = action?.state === "pending" || action?.state === "success";
  const classes = [
    styles.button,
    VARIANT_CLASS[variant],
    SIZE_CLASS[size],
    fullWidth ? styles.buttonFullWidth : null,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      {...rest}
      type={type}
      className={classes}
      disabled={disabled}
      aria-busy={action?.state === "pending" || undefined}
      aria-disabled={isBusy || undefined}
      onClick={(event) => {
        // ocupado sem `disabled`: mantém o foco e a cor, mas não dispara de novo
        if (isBusy) return event.preventDefault();
        onClick?.(event);
      }}
    >
      {action ? <ActionFace {...action}>{children}</ActionFace> : children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "default",
  fullWidth = false,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  const classes = [
    styles.button,
    VARIANT_CLASS[variant],
    SIZE_CLASS[size],
    fullWidth ? styles.buttonFullWidth : null,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Link {...rest} className={classes}>
      {children}
    </Link>
  );
}
