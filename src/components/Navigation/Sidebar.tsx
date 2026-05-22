"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  Clapperboard,
  Lightbulb,
  CreditCard,
  BarChart3,
  Settings,
  Menu,
  X,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import NavItem from "./NavItem";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: Users, label: "Personajes", href: "/personajes" },
  { icon: Clapperboard, label: "Guiones", href: "/guiones" },
  { icon: Lightbulb, label: "Ideas", href: "/ideas" },
  { icon: CreditCard, label: "Suscripciones", href: "/suscripciones" },
  { icon: BarChart3, label: "Analytics", href: "/analytics" },
];

export default function Sidebar() {
  const [open, setOpen] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  // Auto-collapse on tablet, hide on mobile initially
  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      if (w < 640) {
        setOpen(false);
        setCollapsed(false);
      } else if (w < 1024) {
        setOpen(true);
        setCollapsed(true);
      } else {
        setOpen(true);
        setCollapsed(false);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <>
      {/* Mobile toggle */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            onClick={() => setOpen(true)}
            className="fixed top-4 left-4 z-50 flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 backdrop-blur-md border border-gray-200 shadow-sm lg:hidden"
            aria-label="Abrir menú"
          >
            <Menu size={20} />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <>
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-gray-200/80 bg-white/70 backdrop-blur-xl transition-all duration-300 lg:relative ${
                collapsed ? "w-16" : "w-64"
              }`}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-4">
                <div className={`flex items-center gap-3 ${collapsed ? "justify-center w-full" : ""}`}>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-md shadow-blue-500/20">
                    <Sparkles size={18} />
                  </div>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-lg font-bold tracking-tight text-gray-900"
                    >
                      Virtual IA
                    </motion.span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {/* Collapse toggle (desktop only) */}
                  <button
                    onClick={() => setCollapsed(!collapsed)}
                    className={`hidden h-7 w-7 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 lg:flex ${collapsed ? "mx-auto" : ""}`}
                    aria-label={collapsed ? "Expandir sidebar" : "Colapsar sidebar"}
                  >
                    {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                  </button>
                  {/* Close (mobile only) */}
                  <button
                    onClick={() => setOpen(false)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 lg:hidden"
                    aria-label="Cerrar menú"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Nav */}
              <nav className="flex-1 space-y-1 px-3 py-2" aria-label="Navegación principal">
                {navItems.map((item) => {
                  const isActive = pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href));
                  return (
                    <NavItem
                      key={item.label}
                      href={item.href}
                      label={item.label}
                      icon={item.icon}
                      isActive={isActive}
                      isCollapsed={collapsed}
                      onClick={() => window.innerWidth < 1024 && setOpen(false)}
                    />
                  );
                })}
              </nav>

              {/* Bottom */}
              <div className={`px-3 pb-5 ${collapsed ? "px-2" : ""}`}>
                {!collapsed && (
                  <div className="rounded-xl border border-gray-200/80 bg-gradient-to-br from-gray-50 to-white p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-2">
                      Progreso semanal
                    </p>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-gray-700 font-medium">8/12 tareas</span>
                      <span className="text-emerald-600 font-bold text-xs">67%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-gray-200 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: "67%" }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="h-full rounded-full bg-emerald-500"
                      />
                    </div>
                  </div>
                )}
                {collapsed && (
                  <div className="flex justify-center">
                    <div className="h-8 w-8 rounded-full border-2 border-emerald-500 flex items-center justify-center">
                      <span className="text-[9px] font-bold text-emerald-600">67%</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Settings */}
              <div className="border-t border-gray-100 px-3 py-3">
                <NavItem
                  href="#settings"
                  label="Configuración"
                  icon={Settings}
                  isActive={false}
                  isCollapsed={collapsed}
                />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Overlay on mobile */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-30 bg-black/20 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>
    </>
  );
}
