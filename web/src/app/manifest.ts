import type { MetadataRoute } from "next";

/** Manifesto do PWA na paleta "Ferro & Giz": barra e splash em `#09090B`, ícone em `#FF5500`. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Gymbro",
    short_name: "Gymbro",
    description: "Seu caderno de treino.",
    lang: "pt-BR",
    start_url: "/",
    display: "standalone",
    background_color: "#09090B",
    theme_color: "#09090B",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
