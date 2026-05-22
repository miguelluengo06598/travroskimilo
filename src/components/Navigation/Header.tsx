"use client";

import { motion } from "framer-motion";
import {
  Menu,
  Bell,
  Search,
  User,
  Sparkles,
} from "lucide-react";
import { useState } from "react";

interface HeaderProps {
  title: string;
  subtitle?: string;
  onMenuToggle: () => void;
  isSidebarOpen: boolean;
}

export default function Header({ title, subtitle, onMenuToggle, isSidebarOpen }: HeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <motion.header
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-gray-100/80 bg-white/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div className="flex items-center gap-3">
        {!isSidebarOpen && (
          <button
            onClick={onMenuToggle}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-600 transition-colors hover:bg-gray-100 lg:hidden"
            aria-label="Abrir menú"
          >
            <Menu size={20} />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="text-base font-bold text-gray-900 sm:text-lg">{title}</h1>
          {subtitle && <p className="hidden text-xs text-gray-500 sm:block">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div
          className={`relative flex items-center transition-all duration-300 ${
            searchOpen ? "w-full max-w-xs" : "w-36 sm:w-48"
          }`}
        >
          <Search size={15} className="absolute left-3 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar..."
            onFocus={() => setSearchOpen(true)}
            onBlur={() => setSearchOpen(false)}
            className="h-9 w-full rounded-xl border border-gray-200 bg-gray-50/80 pl-9 pr-4 text-sm text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-blue-300 focus:bg-white focus:ring-2 focus:ring-blue-500/10"
          />
        </div>

        <button className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 shadow-sm transition-all hover:border-blue-300 hover:text-blue-600 hover:shadow-md">
          <Bell size={17} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
        </button>

        <button className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 shadow-sm transition-all hover:border-blue-300 hover:text-blue-600 hover:shadow-md">
          <User size={17} />
        </button>
      </div>
    </motion.header>
  );
}
