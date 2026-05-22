"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Save, BarChart3, AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ANALYTICS_PLATFORMS,
  DEFAULT_ANALYTICS_FORM,
  VideoMetricsFormData,
  AnalyticsPlatform,
} from "@/lib/types";
import { useAnalyticsStore } from "@/stores/useAnalyticsStore";

export default function AnalyticsModal() {
  const {
    modalOpen,
    modalMode,
    selectedId,
    videos,
    closeModal,
    addVideo,
    updateVideo,
  } = useAnalyticsStore();

  const [form, setForm] = useState<VideoMetricsFormData>(DEFAULT_ANALYTICS_FORM);
  const [errors, setErrors] = useState<string[]>([]);

  const existing = selectedId ? videos.find((v) => v.id === selectedId) : undefined;

  useEffect(() => {
    if (modalMode === "edit" && existing) {
      setForm({
        platform: existing.platform,
        title: existing.title,
        views: existing.views,
        likes: existing.likes,
        comments: existing.comments,
        shares: existing.shares,
        followers: existing.followers,
        date: existing.date,
        notes: existing.notes || "",
      });
    } else {
      setForm(DEFAULT_ANALYTICS_FORM);
    }
    setErrors([]);
  }, [modalMode, existing, modalOpen]);

  const updateField = <K extends keyof VideoMetricsFormData>(
    field: K,
    value: VideoMetricsFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors.length) setErrors([]);
  };

  const handleSubmit = () => {
    const errs: string[] = [];
    if (!form.title.trim()) errs.push("El título es obligatorio");
    if (form.views < 0) errs.push("Las vistas no pueden ser negativas");
    if (errs.length) {
      setErrors(errs);
      toast.error("Revisa los campos", { icon: <AlertCircle size={16} /> });
      return;
    }

    if (modalMode === "create") {
      addVideo(form);
      toast.success("Video registrado 📊");
    } else if (selectedId) {
      updateVideo(selectedId, form);
      toast.success("Video actualizado ✏️");
    }
    closeModal();
  };

  const inputBase =
    "w-full rounded-xl border border-gray-200 bg-gray-50/80 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-500/10";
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
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring" as const, stiffness: 400, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-3xl border border-white/60 bg-white/95 p-6 shadow-2xl backdrop-blur-xl"
          >
            {/* Header */}
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                  <BarChart3 size={16} />
                </div>
                <h2 className="text-base font-bold text-gray-900">
                  {modalMode === "create" ? "Registrar Video" : "Editar Video"}
                </h2>
              </div>
              <button
                onClick={closeModal}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
                aria-label="Cerrar"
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

            <div className="space-y-4">
              {/* Platform + Title */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelBase}>Plataforma</label>
                  <select
                    className={inputBase}
                    value={form.platform}
                    onChange={(e) => updateField("platform", e.target.value as AnalyticsPlatform)}
                  >
                    {ANALYTICS_PLATFORMS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelBase}>Fecha</label>
                  <input
                    type="date"
                    className={inputBase}
                    value={form.date}
                    onChange={(e) => updateField("date", e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className={labelBase}>Título del video *</label>
                <input
                  className={inputBase}
                  placeholder="Ej: Cómo hacer viral un video en 24h"
                  value={form.title}
                  onChange={(e) => updateField("title", e.target.value)}
                />
              </div>

              {/* Metrics row 1 */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <label className={labelBase}>Vistas</label>
                  <input
                    type="number"
                    min={0}
                    className={inputBase}
                    value={form.views || ""}
                    onChange={(e) => updateField("views", Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className={labelBase}>Likes</label>
                  <input
                    type="number"
                    min={0}
                    className={inputBase}
                    value={form.likes || ""}
                    onChange={(e) => updateField("likes", Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className={labelBase}>Comentarios</label>
                  <input
                    type="number"
                    min={0}
                    className={inputBase}
                    value={form.comments || ""}
                    onChange={(e) => updateField("comments", Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className={labelBase}>Compartidos</label>
                  <input
                    type="number"
                    min={0}
                    className={inputBase}
                    value={form.shares || ""}
                    onChange={(e) => updateField("shares", Number(e.target.value))}
                  />
                </div>
              </div>

              {/* Followers */}
              <div>
                <label className={labelBase}>Seguidores actuales en plataforma</label>
                <input
                  type="number"
                  min={0}
                  className={inputBase}
                  value={form.followers || ""}
                  onChange={(e) => updateField("followers", Number(e.target.value))}
                />
              </div>

              {/* Notes */}
              <div>
                <label className={labelBase}>Notas de rendimiento</label>
                <textarea
                  className={`${inputBase} min-h-[60px] resize-y`}
                  placeholder="Observaciones sobre el rendimiento de este video..."
                  value={form.notes}
                  onChange={(e) => updateField("notes", e.target.value)}
                />
              </div>
            </div>

            {/* Footer */}
            <div className="mt-6 flex items-center justify-end gap-2">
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
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
