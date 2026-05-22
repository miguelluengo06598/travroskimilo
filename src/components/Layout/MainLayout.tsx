"use client";

import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";
import { ReactNode, useMemo } from "react";
import Sidebar from "@/components/Navigation/Sidebar";
import Header from "@/components/Navigation/Header";

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  "/": { title: "Dashboard", subtitle: "Resumen de tu actividad y métricas" },
  "/personajes": { title: "Personajes", subtitle: "Gestiona tus personajes y perfiles" },
  "/guiones": { title: "Guiones", subtitle: "Crea y edita guiones de video" },
  "/suscripciones": { title: "Suscripciones", subtitle: "Controla tus gastos y herramientas" },
};

function getPageInfo(path: string) {
  if (pageTitles[path]) return pageTitles[path];
  // Check parent paths
  for (const [key, value] of Object.entries(pageTitles)) {
    if (key !== "/" && path.startsWith(key)) return value;
  }
  return { title: "Virtual IA", subtitle: "Plataforma de gestión de contenido" };
}

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const pathname = usePathname();
  const pageInfo = useMemo(() => getPageInfo(pathname || "/"), [pathname]);

  return (
    <div className="flex min-h-[100dvh] bg-gray-50/50">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0">
        <Header
          title={pageInfo.title}
          subtitle={pageInfo.subtitle}
          onMenuToggle={() => {}}
          isSidebarOpen={true}
        />
        <AnimatePresence mode="wait">
          <motion.main
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8"
          >
            {children}
          </motion.main>
        </AnimatePresence>
        <footer className="border-t border-gray-100 bg-white/60 px-6 py-3 text-center text-[11px] text-gray-400 backdrop-blur-sm">
          Virtual IA v1.0 · 2025 · Hecho con 💙
        </footer>
      </div>
    </div>
  );
}
