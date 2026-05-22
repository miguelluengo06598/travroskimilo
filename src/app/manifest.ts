import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Virtual IA",
    short_name: "VirtualIA",
    description: "Plataforma moderna de gestión de contenido con IA. Crea personajes, guiones, videos y gestiona tus suscripciones.",
    start_url: "/",
    display: "standalone",
    display_override: ["standalone", "fullscreen", "minimal-ui"],
    background_color: "#ffffff",
    theme_color: "#3b82f6",
    orientation: "portrait-primary",
    scope: "/",
    lang: "es",
    dir: "ltr",
    categories: ["productivity", "utilities", "education"],
    icons: [
      {
        src: "/icon-192x192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icon-512x512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icon-maskable-192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
        purpose: "maskable",
      },
      {
        src: "/icon-maskable-512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Dashboard",
        short_name: "Inicio",
        description: "Ver resumen de actividad",
        url: "/",
        icons: [{ src: "/icon-192x192.svg", sizes: "192x192" }],
      },
      {
        name: "Personajes",
        short_name: "Personajes",
        description: "Gestionar personajes",
        url: "/personajes",
        icons: [{ src: "/icon-192x192.svg", sizes: "192x192" }],
      },
      {
        name: "Guiones",
        short_name: "Guiones",
        description: "Crear y editar guiones",
        url: "/guiones",
        icons: [{ src: "/icon-192x192.svg", sizes: "192x192" }],
      },
    ],
    related_applications: [],
    prefer_related_applications: false,
  };
}
