"use client";

import { useId, useLayoutEffect, useRef } from "react";
import styles from "./ui.module.css";

export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
};

type SegmentedControlProps<T extends string> = {
  /** Nome do grupo para leitores de tela. */
  legend: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: "default" | "sm";
  className?: string;
};

/** Mede a opção marcada e move o indicador até ela; acompanha mudanças de largura do grupo. */
function useThumbPosition(value: string) {
  const groupRef = useRef<HTMLFieldSetElement>(null);

  useLayoutEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    function place() {
      // o rótulo (`label.segment`) é posicionado; medir ele dá o deslocamento dentro do grupo
      const checked = group?.querySelector("input:checked")?.parentElement;
      if (!group || !checked) return;
      group.style.setProperty("--thumb-x", `${checked.offsetLeft}px`);
      group.style.setProperty("--thumb-width", `${checked.offsetWidth}px`);
      group.dataset.ready = "true";
    }

    place();
    const observer = new ResizeObserver(place);
    observer.observe(group);
    return () => observer.disconnect();
  }, [value]);

  return groupRef;
}

/**
 * Escolha única entre poucas opções, sempre visíveis. Usa rádios nativos: setas do teclado trocam
 * a opção e o leitor de tela anuncia o grupo. Um indicador desliza até a opção escolhida.
 */
export function SegmentedControl<T extends string>({
  legend,
  options,
  value,
  onChange,
  size = "default",
  className,
}: SegmentedControlProps<T>) {
  const name = useId();
  const groupRef = useThumbPosition(value);

  return (
    <fieldset
      ref={groupRef}
      className={[styles.segmented, size === "sm" ? styles.segmentedSm : null, className]
        .filter(Boolean)
        .join(" ")}
    >
      <legend className={styles.srOnly}>{legend}</legend>
      <span className={styles.segmentThumb} aria-hidden="true" />
      {options.map((option) => (
        <label key={option.value} className={styles.segment}>
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className={styles.segmentInput}
          />
          <span className={styles.segmentLabel}>{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
