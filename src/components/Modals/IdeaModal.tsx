"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Save, Lightbulb, AlertCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  DEFAULT_IDEA_FORM,
  IDEA_CATEGORIES,
  IdeaCategory,
  IdeaFormData,
} from "@/lib/types";
import { useIdeaStore } from "@/stores/useIdeaStore";

export default function IdeaModal() {
  const {
    modalOpen,
    modalMode,
    selectedId,
    draft,
    closeModal,
    addIdea,
    updateIdea,
    setDraft,
  } = useIdeaStore();

  const [errors, setErrors] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  const conceptRef = useRef<HTMLTextAreaElement>(null);

  // Focus concept on open
  useEffect(() => {
    if (modalOpen) {
      const timer = setTimeout(() => conceptRef.current?.focus(), 100);
      return () => clearTimeout(timer);
    }
  }, [modalOpen]);

  // Autosave draft every 2s
  useEffect(() => {
    if (!modalOpen) return;
    const timer = setInterval(() => {
      if (dirty) {
        localStorage.setItem("virtual-ia-idea-draft", JSON.stringify(draft));
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [modalOpen, draft, dirty]);

  // Restore draft on create
  useEffect(() => {
    if (modalMode === "create" && modalOpen) {
      const saved = localStorage.getItem("virtual-ia-idea-draft");
      if (saved) {
        try {
          setDraft({ ...DEFAULT_IDEA_FORM, ...JSON.parse(saved) });
        } catch {
          // ignore
        }
      }
    }
  }, [modalMode, modalOpen, setDraft]);

  const updateField = <K extends keyof IdeaFormData>(
    field: K,
    value: IdeaFormData[K]
  ) => {
    setDraft({ ...draft, [field]: value });
    setDirty(true);
    if (errors.length) setErrors([]);
  };

  const handleSubmit = () => {
    const errs: string[] = [];
    if (!draft.concept.trim()) errs.push("El concepto es obligatorio");
    if (draft.concept.trim().length < 10) errs.push("El concepto debe tener al menos 10 caracteres");
    if (errs.length) {
      setErrors(errs);
      toast.error("Revisa los campos", { icon: <AlertCircle size={16} /> });
      return;
    }

    if (modalMode === "create") {
      addIdea(draft);
      toast.success("¡Idea guardada! 💡");
    } else if (selectedId) {
      updateIdea(selectedId, draft);
      toast.success("Idea actualizada ✏️");
    }

    localStorage.removeItem("virtual-ia-idea-draft");
    closeModal();
  };

  // Keyboard shortcuts
  useEffect(() => {
    if (!modalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeModal();
      } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        handleSubmit();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [modalOpen, draft, errors, selectedId, modalMode]);

  const inputBase =
    "w-full rounded-xl border border-gray-200 bg-gray-50/80 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-500/10";
  const textareaBase = inputBase + " min-h-[80px] resize-y";
  const labelBase = "block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5";

  return (
    <AnimatePresence>
      {modalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={closeModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="idea-modal-title"
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring" as const, stiffness: 400, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[450px] rounded-3xl border border-white/60 bg-white/95 p-6 shadow-2xl backdrop-blur-xl"
          >
            {/* Header */}
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                  <Lightbulb size={16} />
                </div>
                <h2 id="idea-modal-title" className="text-base font-bold text-gray-900">
                  {modalMode === "create" ? "Nueva Idea" : "Editar Idea"}
                </h2>
              </div>
              <button
                onClick={closeModal}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
                aria-label="Cerrar modal"
              >
                <X size={16} />
              </button>
            </div>

            {/* Errors */}
            <AnimatePresence>
              {errors.length > 0 && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="mb-4 overflow-hidden rounded-xl border border-red-100 bg-red-50 px-4 py-3"
                >
                  <ul className="list-inside list-disc text-xs text-red-600">
                    {errors.map((e, i) => (
                      <li key={i}>{e}</li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form */}
            <div className="space-y-4">
              {/* Concept */}
              <div>
                <label htmlFor="idea-concept" className={labelBase}>
                  Concepto *
                </label>
                <textarea
                  id="idea-concept"
                  ref={conceptRef}
                  className={textareaBase + " min-h-[100px]"}
                  placeholder="Describe tu idea de video en una oración..."
                  value={draft.concept}
                  onChange={(e) => updateField("concept", e.target.value)}
                />
                <p className="mt-1 text-right text-[10px] text-gray-400">
                  {draft.concept.length} chars
                </p>
              </div>

              {/* Category + Characters row */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="idea-category" className={labelBase}>
                    Categoría
                  </label>
                  <select
                    id="idea-category"
                    className={inputBase}
                    value={draft.category}
                    onChange={(e) => updateField("category", e.target.value as IdeaCategory)}
                  >
                    {IDEA_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="idea-characters" className={labelBase}>
                    Personajes
                  </label>
                  <input
                    id="idea-characters"
                    className={inputBase}
                    placeholder="Ej: Oso Principal, Invitado"
                    value={draft.characters}
                    onChange={(e) => updateField("characters", e.target.value)}
                  />
                </div>
              </div>

              {/* Hook */}
              <div>
                <label htmlFor="idea-hook" className={labelBase}>
                  Hook / Gancho
                </label>
                <textarea
                  id="idea-hook"
                  className={textareaBase}
                  placeholder="¿Cómo enganchas al espectador en los primeros 2 segundos?"
                  value={draft.hook}
                  onChange={(e) => updateField("hook", e.target.value)}
                />
              </div>

              {/* Reference */}
              <div>
                <label htmlFor="idea-reference" className={labelBase}>
                  Referentes
                </label>
                <input
                  id="idea-reference"
                  className={inputBase}
                  placeholder="¿Qué videos te inspiraron?"
                  value={draft.reference}
                  onChange={(e) => updateField("reference", e.target.value)}
                />
              </div>
            </div>

            {/* Footer */}
            <div className="mt-6 flex items-center justify-between">
              <p className="text-[11px] text-gray-400">
                {dirty ? "Borrador guardado" : "Ctrl+Enter para guardar"}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={closeModal}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
                >
                  Cancelar
                </button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-colors hover:bg-blue-700"
                >
                  <Save size={15} />
                  Guardar
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
