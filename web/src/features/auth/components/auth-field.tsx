"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Field } from "@/components/ui/field";
import styles from "./auth.module.css";

type AuthFieldProps = {
  id: string;
  name: string;
  label: string;
  type?: "text" | "email" | "password";
  autoComplete: string;
  value: string;
  hint?: string;
  error?: string;
  onChange: (value: string) => void;
};

/** `Field` do design system com os ajustes de credenciais e o botão de mostrar senha. */
export function AuthField({
  id,
  name,
  label,
  type = "text",
  autoComplete,
  value,
  hint,
  error,
  onChange,
}: AuthFieldProps) {
  const [isVisible, setIsVisible] = useState(false);
  const isPassword = type === "password";
  const isHandle = name === "username" || name === "identifier";

  return (
    <Field
      id={id}
      name={name}
      label={label}
      hint={hint}
      error={error}
      type={isPassword && isVisible ? "text" : type}
      autoComplete={autoComplete}
      required
      value={value}
      onChange={(event) => onChange(event.target.value)}
      spellCheck={type !== "email" && !isHandle}
      autoCapitalize={isHandle ? "none" : undefined}
      action={
        isPassword ? (
          <button
            type="button"
            className={styles.reveal}
            onClick={() => setIsVisible((visible) => !visible)}
            aria-label={isVisible ? "Ocultar senha" : "Mostrar senha"}
            aria-pressed={isVisible}
          >
            {isVisible ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
          </button>
        ) : undefined
      }
    />
  );
}
