import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { IBM_Plex_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "../styles/globals.css";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import MainLayout from "@/components/Layout/MainLayout";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: {
    default: "Virtual IA — Gestión de Contenido con IA",
    template: "%s | Virtual IA",
  },
  description:
    "Plataforma moderna de gestión de contenido con IA. Crea personajes, guiones, videos y gestiona tus suscripciones de forma inteligente.",
  keywords: [
    "IA",
    "contenido",
    "videos",
    "personajes",
    "guiones",
    "suscripciones",
    "gestión",
  ],
  authors: [{ name: "Virtual IA" }],
  creator: "Virtual IA",
  publisher: "Virtual IA",
  robots: "index, follow",
  metadataBase: new URL("https://virtual-ia.app"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: "https://virtual-ia.app",
    siteName: "Virtual IA",
    title: "Virtual IA — Gestión de Contenido con IA",
    description:
      "Plataforma moderna de gestión de contenido con IA. Crea personajes, guiones, videos y gestiona tus suscripciones.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Virtual IA",
    description: "Gestión de contenido con IA",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Virtual IA",
    startupImage: [
      {
        url: "/icon-512x512.svg",
        media: "(device-width: 320px) and (device-height: 568px)",
      },
    ],
  },
  applicationName: "Virtual IA",
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icon-192x192.svg", sizes: "192x192", type: "image/svg+xml" },
      { url: "/icon-512x512.svg", sizes: "512x512", type: "image/svg+xml" },
    ],
    apple: [
      { url: "/icon-192x192.svg", sizes: "192x192", type: "image/svg+xml" },
    ],
    shortcut: "/icon-192x192.svg",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#3b82f6" },
    { media: "(prefers-color-scheme: dark)", color: "#1e3a5f" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${ibmPlexMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <link rel="manifest" href="/manifest.webmanifest" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Virtual IA" />
        <meta name="msapplication-TileColor" content="#3b82f6" />
        <meta name="msapplication-tap-highlight" content="no" />
        <meta name="format-detection" content="telephone=no" />
      </head>
      <body className="min-h-[100dvh] bg-white text-gray-900">
        <ServiceWorkerRegister />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "rgba(255,255,255,0.95)",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
              border: "1px solid rgba(229,231,235,0.8)",
              fontSize: "13px",
              fontWeight: 500,
            },
          }}
        />
        <MainLayout>{children}</MainLayout>
      </body>
    </html>
  );
}
