import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "NEXO | Gestão Pessoal",
    short_name: "NEXO",
    description: "Organize suas finanças, rotina, tarefas e objetivos em um só lugar.",
    lang: "pt-BR",
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#0c0c0e",
    theme_color: "#0c0c0e",
    categories: ["finance", "productivity", "lifestyle"],
    icons: [
      { src: "/icons/nexo-192.svg", sizes: "192x192", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/nexo-512.svg", sizes: "512x512", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/nexo-maskable.svg", sizes: "512x512", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
