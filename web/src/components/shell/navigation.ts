import { Dumbbell, Home, TrendingUp, UserRound, type LucideIcon } from "lucide-react";

export type NavDestination = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Rotas que acendem este destino. `/` só casa com a raiz exata. */
  matchPrefixes: readonly string[];
};

/** Os 4 destinos autenticados, iguais na barra inferior (mobile) e na sidebar (desktop). */
export const NAV_DESTINATIONS: readonly NavDestination[] = [
  { href: "/", label: "Início", icon: Home, matchPrefixes: ["/"] },
  { href: "/treinar", label: "Treinar", icon: Dumbbell, matchPrefixes: ["/treinar", "/train"] },
  {
    href: "/progress",
    label: "Progresso",
    icon: TrendingUp,
    // composição corporal vive dentro de Progresso
    matchPrefixes: ["/progress", "/bioimpedance"],
  },
  { href: "/profile", label: "Perfil", icon: UserRound, matchPrefixes: ["/profile"] },
];

export function isCurrentRoute(pathname: string, matchPrefixes: readonly string[]): boolean {
  return matchPrefixes.some((prefix) =>
    prefix === "/" ? pathname === "/" : pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
