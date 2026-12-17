"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Remonta o conteúdo a cada rota para a entrada (fade + 8px) rodar de novo; ver `.content-enter`. */
export function RouteTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div key={pathname} className="content-enter">
      {children}
    </div>
  );
}
