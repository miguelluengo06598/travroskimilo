"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Save,
  Copy,
  FileText,
  Eye,
  CheckCircle2,
  Clock,
  Video,
  Tag,
  Music,
  Timer,
  ChevronDown,
  Sparkles,
  Loader2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  DEFAULT_SCRIPT_FORM,
  PLATFORMS,
  ScriptFormData,
  ScriptStatus,
} from "@/lib/types";
import { STATUS_CONFIG } from "@/lib/constants";
import { useCharacterStore } from "@/stores/useCharacterStore";
import { useScriptStore } from "@/stores/useScriptStore";
import BackgroundSelector from "./BackgroundSelector";
import ScriptPreview from "./ScriptPreview";
import ScriptVersionHistory from "./ScriptVersionHistory";

export default function ScriptEditor() {
  const {
    isEditorOpen,
    editorMode,
    selectedScriptId,
    activeMobileTab,
    setActiveMobileTab,
    closeEditor,
    createScript,
    updateScript,
    saveVersion,
    duplicateScript,
    getScriptById,
  } = useScriptStore();

  const { characters } = useCharacterStore();

  const [form, setForm] = useState<ScriptFormData>(DEFAULT_SCRIPT_FORM);
  const [tagInput, setTagInput] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [showStatusMenu, setShowStatusMenu] = useState(false);

  const existingScript = useMemo(
    () => (selectedScriptId ? getScriptById(selectedScriptId) : undefined),
    [selectedScriptId, getScriptById]
  );

  // Load existing data
  useEffect(() => {
    if (editorMode === "edit" && existingScript) {
      const { id, versions, createdAt, updatedAt, ...rest } = existingScript;
      setForm(rest);
    } else {
      setForm(DEFAULT_SCRIPT_FORM);
    }
    setTagInput("");
    setShowStatusMenu(false);
  }, [editorMode, existingScript, isEditorOpen]);

  const updateField = <K extends keyof ScriptFormData>(
    field: K,
    value: ScriptFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      toast.error("El título del guión es obligatorio");
      return;
    }
    setIsSaving(true);
    // Simulate network
    await new Promise((r) => setTimeout(r, 600));

    if (editorMode === "create") {
      createScript(form);
      toast.success("Guión creado 🎬");
    } else if (selectedScriptId) {
      updateScript(selectedScriptId, form);
      toast.success("Guión actualizado ✏️");
    }
    setIsSaving(false);
    closeEditor();
  };

  const handleSaveVersion = () => {
    if (selectedScriptId) {
      saveVersion(selectedScriptId);
      toast.success("Versión guardada en historial");
    }
  };

  const handleDuplicate = () => {
    if (selectedScriptId) {
      duplicateScript(selectedScriptId);
      toast.success("Guión duplicado");
      closeEditor();
    }
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (!t || form.categoryTags.includes(t)) {
      setTagInput("");
      return;
    }
    updateField("categoryTags", [...form.categoryTags, t]);
    setTagInput("");
  };

  const removeTag = (t: string) => {
    updateField(
      "categoryTags",
      form.categoryTags.filter((x) => x !== t)
    );
  };

  const inputBase =
    "w-full rounded-xl border border-gray-200 bg-gray-50/80 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-500/10";
  const labelBase = "block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5";

  const statusConfig = STATUS_CONFIG[form.status];
  const StatusIcon = statusConfig.icon;

  return (
    <AnimatePresence>
      {isEditorOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex flex-col bg-white"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                onClick={closeEditor}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
              >
                <X size={18} />
              </button>
              <div>
                <h2 className="text-base font-bold text-gray-900 sm:text-lg">
                  {editorMode === "create" ? "Nuevo Guión" : "Editar Guión"}
                </h2>
                <p className="text-[11px] text-gray-500 hidden sm:block">
                  {editorMode === "create"
                    ? "Escribe tu guión y previsualiza en tiempo real"
                    : `Última edición: ${existingScript ? new Date(existingScript.updatedAt).toLocaleDateString("es-ES") : "—"}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {/* Status badge */}
              <div className="relative">
                <button
                  onClick={() => setShowStatusMenu(!showStatusMenu)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${statusConfig.bg} ${statusConfig.color}`}
                >
                  <StatusIcon size={13} />
                  <span className="hidden sm:inline">{statusConfig.label}</span>
                  <ChevronDown size={12} />
                </button>
                <AnimatePresence>
                  {showStatusMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: -4, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.97 }}
                      className="absolute right-0 top-full z-20 mt-2 w-48 rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl"
                    >
                      {(Object.keys(STATUS_CONFIG) as ScriptStatus[]).map((s) => {
                        const cfg = STATUS_CONFIG[s];
                        const Icon = cfg.icon;
                        return (
                          <button
                            key={s}
                            onClick={() => {
                              updateField("status", s);
                              setShowStatusMenu(false);
                            }}
                            className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                              form.status === s
                                ? "bg-gray-50 text-gray-900"
                                : "text-gray-600 hover:bg-gray-50"
                            }`}
                          >
                            <Icon size={14} className={cfg.color} />
                            {cfg.label}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {editorMode === "edit" && existingScript && (
                <>
                  <ScriptVersionHistory
                    versions={existingScript.versions}
                    onRestore={(vid) => {
                      useScriptStore.getState().restoreVersion(selectedScriptId!, vid);
                      const refreshed = useScriptStore.getState().getScriptById(selectedScriptId!);
                      if (refreshed) {
                        const { id, versions, createdAt, updatedAt, ...rest } = refreshed;
                        setForm(rest);
                      }
                      toast.success("Versión restaurada");
                    }}
                  />
                  <button
                    onClick={handleDuplicate}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 shadow-sm transition-colors hover:border-blue-300 hover:text-blue-600"
                  >
                    <Copy size={13} />
                    <span className="hidden sm:inline">Duplicar</span>
                  </button>
                  <button
                    onClick={handleSaveVersion}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 shadow-sm transition-colors hover:border-blue-300 hover:text-blue-600"
                  >
                    <Clock size={13} />
                    <span className="hidden sm:inline">Versionar</span>
                  </button>
                </>
              )}

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleSave}
                disabled={isSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-colors hover:bg-blue-700 disabled:opacity-60"
              >
                {isSaving ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                <span className="hidden sm:inline">
                  {isSaving ? "Guardando..." : "Guardar"}
                </span>
              </motion.button>
            </div>
          </div>

          {/* Mobile Tabs */}
          <div className="flex border-b border-gray-100 sm:hidden">
            <button
              onClick={() => setActiveMobileTab("editor")}
              className={`flex flex-1 items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${
                activeMobileTab === "editor"
                  ? "border-b-2 border-blue-600 text-blue-600"
                  : "text-gray-500"
              }`}
            >
              <FileText size={16} />
              Editor
            </button>
            <button
              onClick={() => setActiveMobileTab("preview")}
              className={`flex flex-1 items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${
                activeMobileTab === "preview"
                  ? "border-b-2 border-blue-600 text-blue-600"
                  : "text-gray-500"
              }`}
            >
              <Eye size={16} />
              Preview
            </button>
          </div>

          {/* Content Area */}
          <div className="flex flex-1 overflow-hidden">
            {/* Editor Panel */}
            <AnimatePresence mode="wait">
              {(activeMobileTab === "editor" || typeof window !== "undefined") && (
                <motion.div
                  key="editor"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25 }}
                  className={`flex flex-1 flex-col overflow-y-auto bg-gray-50/50 sm:w-1/2 sm:max-w-2xl ${
                    activeMobileTab === "preview" ? "hidden sm:flex" : ""
                  }`}
                >
                  <div className="space-y-6 p-4 sm:p-6">
                    {/* Title */}
                    <div>
                      <label className={labelBase}>Título del guión *</label>
                      <input
                        className={inputBase}
                        placeholder="Ej: Cómo invertir en bolsa sin perder dinero"
                        value={form.title}
                        onChange={(e) => updateField("title", e.target.value)}
                      />
                    </div>

                    {/* Script content */}
                    <div>
                      <label className={labelBase}>Contenido del guión</label>
                      <textarea
                        className={`${inputBase} min-h-[240px] font-mono text-sm leading-relaxed`}
                        placeholder={`ESCENA 1 - INTRO\n\n[Personaje saluda a cámara con energía]\n\nHola a todos, hoy vamos a hablar de...\n\nESCENA 2 - DESARROLLO\n\n[Gráfico animado aparece]\n\nEl primer punto clave es...`}
                        value={form.content}
                        onChange={(e) => updateField("content", e.target.value)}
                      />
                      <p className="mt-1.5 text-[11px] text-gray-400">
                        Usa doble salto de línea para separar escenas. El preview se actualiza en
                        tiempo real.
                      </p>
                    </div>

                    {/* Character select */}
                    <div>
                      <label className={labelBase}>Personaje</label>
                      <select
                        className={inputBase}
                        value={form.characterId ?? ""}
                        onChange={(e) =>
                          updateField("characterId", e.target.value || null)
                        }
                      >
                        <option value="">Sin personaje asignado</option>
                        {characters.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nombre} {c.apodo ? `(${c.apodo})` : ""}
                          </option>
                        ))}
                      </select>
                      {characters.length === 0 && (
                        <p className="mt-1 text-[11px] text-amber-600">
                          Crea personajes primero en el módulo Personajes para asignarlos aquí.
                        </p>
                      )}
                    </div>

                    {/* Platform */}
                    <div>
                      <label className={labelBase}>Plataforma objetivo</label>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {PLATFORMS.map((p) => {
                          const active = form.platform === p.id;
                          return (
                            <button
                              key={p.id}
                              onClick={() => updateField("platform", p.id)}
                              className={`flex flex-col items-center gap-1.5 rounded-xl border-2 px-3 py-3 text-xs font-medium transition-all ${
                                active
                                  ? "border-blue-500 bg-blue-50 text-blue-700 shadow-sm"
                                  : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                              }`}
                            >
                              <span className="text-sm font-bold">{p.label}</span>
                              <span className="text-[10px] text-gray-400">{p.ratio}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Background */}
                    <div>
                      <label className={labelBase}>Fondo / Escenario</label>
                      <BackgroundSelector
                        selectedId={form.backgroundId}
                        onSelect={(id) => updateField("backgroundId", id)}
                      />
                    </div>

                    {/* Meta fields row */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label className={labelBase}>
                          <Timer size={12} className="inline mr-1" />
                          Duración estimada
                        </label>
                        <input
                          className={inputBase}
                          placeholder="Ej: 00:45, 1:30..."
                          value={form.duration}
                          onChange={(e) => updateField("duration", e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelBase}>
                          <Music size={12} className="inline mr-1" />
                          Música / Audio
                        </label>
                        <input
                          className={inputBase}
                          placeholder="Ej: Upbeat corporate, Lo-fi chill..."
                          value={form.music}
                          onChange={(e) => updateField("music", e.target.value)}
                        />
                      </div>
                    </div>

                    {/* Tags */}
                    <div>
                      <label className={labelBase}>
                        <Tag size={12} className="inline mr-1" />
                        Categorías
                      </label>
                      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-gray-200 bg-gray-50/80 px-3 py-2.5 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-500/10">
                        {form.categoryTags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700"
                          >
                            {tag}
                            <button
                              onClick={() => removeTag(tag)}
                              className="rounded-full hover:bg-blue-200"
                            >
                              <X size={11} />
                            </button>
                          </span>
                        ))}
                        <input
                          className="min-w-[80px] flex-1 bg-transparent py-1 text-sm outline-none placeholder:text-gray-400"
                          placeholder="Añade categoría + Enter"
                          value={tagInput}
                          onChange={(e) => setTagInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              addTag();
                            }
                          }}
                        />
                      </div>
                    </div>

                    {/* Tips */}
                    <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-4">
                      <div className="flex items-start gap-3">
                        <Sparkles size={18} className="mt-0.5 shrink-0 text-blue-500" />
                        <div>
                          <p className="text-xs font-semibold text-blue-800">Consejo de IA</p>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-blue-700">
                            Los primeros 3 segundos son críticos. Empieza con una pregunta o dato
                            sorprendente para retener la atención del espectador.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Preview Panel */}
            <div
              className={`flex flex-1 items-center justify-center border-l border-gray-100 bg-gradient-to-br from-gray-50 to-blue-50/30 sm:flex ${
                activeMobileTab === "editor" ? "hidden sm:flex" : ""
              }`}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.15, duration: 0.35 }}
                className="p-6"
              >
                <ScriptPreview script={form} />
              </motion.div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
