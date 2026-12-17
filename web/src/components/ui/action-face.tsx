"use client";

import { Check, CircleAlert } from "lucide-react";
import { AnimatePresence, MotionConfig, motion, type Transition } from "motion/react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { ActionState } from "@/lib/use-async-action";
import styles from "./ui.module.css";

/** Mola criticamente amortecida: assenta sem passar do ponto. */
const smooth: Transition = { type: "spring", bounce: 0, duration: 0.35 };

type ActionFaceProps = {
  state: ActionState;
  pendingLabel: string;
  successLabel: string;
  /** Conteúdo em repouso: rótulo e, se houver, ícone. */
  children: ReactNode;
};

function faceContent({ state, pendingLabel, successLabel, children }: ActionFaceProps): ReactNode {
  switch (state) {
    case "idle":
      return children;
    case "pending":
      return (
        <>
          <span className={styles.buttonSpinner} aria-hidden="true" />
          {pendingLabel}
        </>
      );
    case "success":
      return (
        <>
          <Check size={17} strokeWidth={2.25} aria-hidden="true" />
          {successLabel}
        </>
      );
    case "error":
      return (
        <>
          <CircleAlert size={17} strokeWidth={2} aria-hidden="true" />
          Tente de novo
        </>
      );
  }
}

/** A largura acompanha o conteúdo, para o botão crescer e encolher com o rótulo. */
function WidthSpring({ children }: { children: ReactNode }) {
  const inner = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number>();

  useLayoutEffect(() => {
    const element = inner.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.borderBoxSize[0].inlineSize));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.span
      className={styles.actionWidth}
      initial={false}
      animate={{ width: width ?? "auto" }}
      transition={smooth}
    >
      <span ref={inner} className={styles.actionInner}>
        {children}
      </span>
    </motion.span>
  );
}

/** Troca rótulo e ícone de um botão conforme a ação: fade com leve subida e desfoque. */
export function ActionFace(props: ActionFaceProps) {
  return (
    <MotionConfig reducedMotion="user">
      <WidthSpring>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={props.state}
            className={styles.actionFace}
            initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
            transition={smooth}
          >
            {faceContent(props)}
          </motion.span>
        </AnimatePresence>
      </WidthSpring>
      <span className={styles.srOnly} aria-live="polite">
        {props.state === "pending" ? props.pendingLabel : props.state === "success" ? props.successLabel : ""}
      </span>
    </MotionConfig>
  );
}
