"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Plus,
  X,
  FileText,
  Clock,
  CheckCircle2,
  Video,
  Pencil,
  Copy,
  Trash2,
  Filter,
  Clapperboard,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PLATFORMS, ScriptStatus } from "@/lib/types";
import { STATUS_CONFIG } from "@/lib/constants";
import { useScriptStore } from "@/stores/useScriptStore";
import ScriptEditor from "./ScriptEditor";

export default function ScriptList() {
  const {
    scripts,
    openCreateEditor,
    openEditEditor,
    deleteScript,
    duplicateScript,
  } = useScriptStore();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ScriptStatus | "all">("all");
  const [platformFilter, setPlatformFilter] = useState<string>("all");

  const filtered = scripts.filter((s) => {
    const q = search.toLowerCase().trim();
    const matchesSearch =
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.content.toLowerCase().includes(q) ||
      s.categoryTags.some((t) => t.toLowerCase().includes(q));
    const matchesStatus = statusFilter === "all" || s.status === statusFilter;
    const matchesPlatform = platformFilter === "all" || s.platform === platformFilter;
    return matchesSearch && matchesStatus && matchesPlatform;
  });

  return (
    <div className="flex flex-1 flex-col">
      {/* Toolbar */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-col gap-4 border-b border-gray-100 bg-white/70 px-6 py-5 backdrop-blur-xl"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            {filtered.length} {filtered.length === 1 ? "guión" : "guiones"} en producción
          </p>
          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar guiones..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50/80 pl-9 pr-4 text-sm text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-500/10"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 hover:bg-gray-100"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={openCreateEditor}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 hover:bg-blue-700"
            >
              <Plus size={16} />
              <span className="hidden sm:inline">Nuevo</span>
            </motion.button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            <Filter size={11} />
            Filtrar
          </span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ScriptStatus | "all")}
            className="h-8 rounded-lg border border-gray-200 bg-white px-2.5 text-xs text-gray-700 outline-none focus:border-blue-400"
          >
            <option value="all">Todos los estados</option>
            <option value="draft">Borrador</option>
            <option value="ready">Listo para grabar</option>
            <option value="recorded">Grabado</option>
          </select>
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="h-8 rounded-lg border border-gray-200 bg-white px-2.5 text-xs text-gray-700 outline-none focus:border-blue-400"
          >
            <option value="all">Todas las plataformas</option>
            {PLATFORMS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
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
              <Clapperboard size={28} />
            </div>
            <h3 className="mt-4 text-base font-semibold text-gray-900">
              {search || statusFilter !== "all" || platformFilter !== "all"
                ? "Ningún guión coincide"
                : "Aún no hay guiones"}
            </h3>
            <p className="mt-1 max-w-xs text-sm text-gray-500">
              {search || statusFilter !== "all" || platformFilter !== "all"
                ? "Prueba con otros filtros o limpia la búsqueda."
                : "Crea tu primer guión y previsualiza cómo quedará en el móvil."}
            </p>
            {!search && statusFilter === "all" && platformFilter === "all" && (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={openCreateEditor}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 hover:bg-blue-700"
              >
                <Plus size={16} />
                Crear guión
              </motion.button>
            )}
          </motion.div>
        ) : (
          <motion.div layout className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence>
              {filtered.map((script, i) => (
                <ScriptCard
                  key={script.id}
                  script={script}
                  index={i}
                  onEdit={() => openEditEditor(script.id)}
                  onDuplicate={() => {
                    duplicateScript(script.id);
                    toast.success("Guión duplicado");
                  }}
                  onDelete={() => {
                    if (window.confirm(`¿Eliminar "${script.title}"?`)) {
                      deleteScript(script.id);
                      toast.success("Guión eliminado");
                    }
                  }}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      <ScriptEditor />
    </div>
  );
}

// ─── Script Card ────────────────────────────────────────────────────

import { BACKGROUNDS } from "@/lib/types";

function ScriptCard({
  script,
  index,
  onEdit,
  onDuplicate,
  onDelete,
}: {
  script: ReturnType<typeof useScriptStore.getState>["scripts"][number];
  index: number;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const statusCfg = STATUS_CONFIG[script.status];
  const StatusIcon = statusCfg.icon;
  const platform = PLATFORMS.find((p) => p.id === script.platform);
  const bg = BACKGROUNDS.find((b) => b.id === script.backgroundId);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.92, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92, y: 12 }}
      transition={{ type: "spring" as const, stiffness: 300, damping: 24, delay: index * 0.04 }}
      whileHover={{ y: -4 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/60 bg-white/70 shadow-sm backdrop-blur-xl transition-shadow hover:shadow-lg"
    >
      {/* Top gradient bar */}
      <div
        className="h-2 w-full"
        style={{ background: bg?.style || "#e5e7eb" }}
      />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-base font-bold text-gray-900">{script.title}</h3>
            <p className="mt-0.5 text-xs text-gray-500">
              {platform?.label} · {script.duration || "Sin duración"}
            </p>
          </div>
          <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <button
              onClick={onEdit}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-blue-50 hover:text-blue-600"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={onDuplicate}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
            >
              <Copy size={14} />
            </button>
            <button
              onClick={onDelete}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-gray-600">
          {script.content || "Sin contenido aún"}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-semibold ${statusCfg.bg} ${statusCfg.color}`}
          >
            <StatusIcon size={11} />
            {statusCfg.label}
          </span>
          {script.categoryTags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-gray-100 px-2 py-1 text-[10px] font-medium text-gray-600"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-[11px] text-gray-400">
          <span className="flex items-center gap-1">
            <FileText size={11} />
            {script.content.length > 0 ? `${script.content.length} chars` : "Vacío"}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={11} />
            {new Date(script.updatedAt).toLocaleDateString("es-ES", {
              day: "2-digit",
              month: "short",
            })}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
