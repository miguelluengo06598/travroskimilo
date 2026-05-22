"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Plus,
  X,
  Lightbulb,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { useIdeaStore } from "@/stores/useIdeaStore";
import { IDEA_CATEGORIES, CATEGORY_COLORS } from "@/lib/types";
import IdeaCard from "@/components/Cards/IdeaCard";
import IdeaModal from "@/components/Modals/IdeaModal";

export default function IdeaList() {
  const {
    ideas,
    searchQuery,
    setSearchQuery,
    filterCategory,
    setFilterCategory,
    openCreateModal,
    openEditModal,
    deleteIdea,
    duplicateIdea,
    getFilteredIdeas,
    getCountByCategory,
  } = useIdeaStore();

  const filtered = getFilteredIdeas();

  return (
    <div className="flex flex-1 flex-col">
      {/* Toolbar */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-col gap-4 border-b border-gray-100 bg-white/70 px-6 py-4 backdrop-blur-xl"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            {filtered.length} {filtered.length === 1 ? "idea" : "ideas"} capturadas
          </p>
          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Buscar ideas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50/80 pl-9 pr-4 text-sm text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-500/10"
                aria-label="Buscar ideas"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 hover:bg-gray-100"
                  aria-label="Limpiar búsqueda"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={openCreateModal}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-colors hover:bg-blue-700"
            >
              <Plus size={16} />
              <span className="hidden sm:inline">Nueva Idea</span>
            </motion.button>
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <span className="flex shrink-0 items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            <SlidersHorizontal size={11} />
            Filtrar
          </span>
          <button
            onClick={() => setFilterCategory("all")}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
              filterCategory === "all"
                ? "bg-gray-900 text-white shadow-sm"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            Todas ({ideas.length})
          </button>
          {IDEA_CATEGORIES.map((c) => {
            const count = getCountByCategory(c.id);
            const active = filterCategory === c.id;
            const col = CATEGORY_COLORS[c.id];
            return (
              <button
                key={c.id}
                onClick={() => setFilterCategory(active ? "all" : c.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? `${col.bg} ${col.text} ${col.border} shadow-sm`
                    : "border-transparent bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${active ? col.dot : "bg-gray-400"}`} />
                {c.label} ({count})
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        {filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
              <Lightbulb size={28} />
            </div>
            <h3 className="mt-4 text-base font-semibold text-gray-900">
              {searchQuery || filterCategory !== "all"
                ? "Ninguna idea coincide"
                : "No hay ideas aún"}
            </h3>
            <p className="mt-1 max-w-xs text-sm text-gray-500">
              {searchQuery || filterCategory !== "all"
                ? "Prueba con otros términos o limpia los filtros."
                : "¡Empieza a apuntar ideas! La creatividad fluye cuando la capturas."}
            </p>
            {!searchQuery && filterCategory === "all" && (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={openCreateModal}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 hover:bg-blue-700"
              >
                <Plus size={16} />
                Nueva Idea
              </motion.button>
            )}
          </motion.div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-2"
          >
            <AnimatePresence>
              {filtered.map((idea, i) => (
                <IdeaCard
                  key={idea.id}
                  idea={idea}
                  index={i}
                  onEdit={(idea) => openEditModal(idea.id)}
                  onDuplicate={(id) => {
                    duplicateIdea(id);
                    toast.success("Idea duplicada");
                  }}
                  onDelete={(id) => {
                    if (window.confirm("¿Eliminar esta idea?")) {
                      deleteIdea(id);
                      toast.success("Idea eliminada");
                    }
                  }}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      <IdeaModal />
    </div>
  );
}
