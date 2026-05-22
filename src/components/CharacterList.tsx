"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Search, Plus, SlidersHorizontal, X, Users } from "lucide-react";
import { useCharacterStore } from "@/stores/useCharacterStore";
import CharacterCard from "./CharacterCard";
import CharacterModal from "./CharacterModal";

export default function CharacterList() {
  const {
    openCreateModal,
    searchQuery,
    setSearchQuery,
    filterTag,
    setFilterTag,
    getFilteredCharacters,
    getAllTags,
  } = useCharacterStore();

  const characters = getFilteredCharacters();
  const allTags = getAllTags();

  return (
    <div className="flex flex-1 flex-col">
      {/* Toolbar */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-col gap-4 border-b border-gray-100 bg-white/70 px-6 py-5 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between"
      >
        <p className="text-sm text-gray-500">
          {characters.length} {characters.length === 1 ? "personaje" : "personajes"} en tu universo
        </p>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar personajes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50/80 pl-9 pr-4 text-sm text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-500/10"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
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
            <span className="hidden sm:inline">Nuevo</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Active filters */}
      <AnimatePresence>
        {(filterTag || searchQuery) && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-gray-100 bg-gray-50/50 px-6"
          >
            <div className="flex flex-wrap items-center gap-2 py-3">
              <span className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                <SlidersHorizontal size={12} />
                Filtros activos:
              </span>
              {searchQuery && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-medium text-gray-700 shadow-sm ring-1 ring-gray-200">
                  Busca: "{searchQuery}"
                  <button onClick={() => setSearchQuery("")} className="rounded-full hover:bg-gray-100 p-0.5">
                    <X size={11} />
                  </button>
                </span>
              )}
              {filterTag && (
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 shadow-sm ring-1 ring-blue-200">
                  Tag: {filterTag}
                  <button onClick={() => setFilterTag(null)} className="rounded-full hover:bg-blue-100 p-0.5">
                    <X size={11} />
                  </button>
                </span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tag cloud */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 px-6 py-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            Tags
          </span>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setFilterTag(filterTag === tag ? null : tag)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition-all ${
                filterTag === tag
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* Grid */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        {characters.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
              <Users size={28} />
            </div>
            <h3 className="mt-4 text-base font-semibold text-gray-900">
              {searchQuery || filterTag ? "Ningún personaje coincide" : "Aún no hay personajes"}
            </h3>
            <p className="mt-1 max-w-xs text-sm text-gray-500">
              {searchQuery || filterTag
                ? "Prueba con otros términos de búsqueda o limpia los filtros."
                : "Crea tu primer personaje para empezar a construir tu universo narrativo."}
            </p>
            {!searchQuery && !filterTag && (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={openCreateModal}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 hover:bg-blue-700"
              >
                <Plus size={16} />
                Crear personaje
              </motion.button>
            )}
          </motion.div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
          >
            <AnimatePresence>
              {characters.map((c, i) => (
                <CharacterCard key={c.id} character={c} index={i} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      <CharacterModal />
    </div>
  );
}
