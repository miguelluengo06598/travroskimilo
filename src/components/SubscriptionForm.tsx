"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Save,
  AlertTriangle,
  Eye,
  EyeOff,
  Link2,
  Mail,
  Lock,
  CreditCard,
  CalendarClock,
  Tag,
  FileText,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  DEFAULT_SUBSCRIPTION_FORM,
  Subscription,
  SubscriptionFormData,
  SubscriptionStatus,
  CYCLE_LABELS,
  STATUS_LABELS,
} from "@/lib/types";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";

export default function SubscriptionForm() {
  const {
    modalOpen,
    modalMode,
    selectedId,
    subscriptions,
    closeModal,
    createSubscription,
    updateSubscription,
  } = useSubscriptionStore();

  const [form, setForm] = useState<SubscriptionFormData>(DEFAULT_SUBSCRIPTION_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const existing = selectedId ? subscriptions.find((s) => s.id === selectedId) : undefined;

  useEffect(() => {
    if (modalMode === "edit" && existing) {
      const { id, createdAt, updatedAt, ...rest } = existing;
      setForm(rest);
    } else {
      setForm(DEFAULT_SUBSCRIPTION_FORM);
    }
    setShowPassword(false);
    setErrors([]);
  }, [modalMode, existing, modalOpen]);

  const updateField = <K extends keyof SubscriptionFormData>(
    field: K,
    value: SubscriptionFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors.length) setErrors([]);
  };

  const handleSubmit = () => {
    const errs: string[] = [];
    if (!form.name.trim()) errs.push("El nombre del servicio es obligatorio");
    if (form.cost < 0) errs.push("El costo no puede ser negativo");
    if (errs.length) {
      setErrors(errs);
      return;
    }

    if (modalMode === "create") {
      createSubscription(form);
      toast.success(`Suscripción "${form.name}" creada`);
    } else if (selectedId) {
      updateSubscription(selectedId, form);
      toast.success(`Suscripción "${form.name}" actualizada`);
    }
    closeModal();
  };

  const inputBase =
    "w-full rounded-xl border border-gray-200 bg-gray-50/80 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-500/10";
  const labelBase = "block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5";

  const statusOptions: SubscriptionStatus[] = ["active", "paused", "inactive"];
  const cycleOptions = Object.keys(CYCLE_LABELS) as Array<keyof typeof CYCLE_LABELS>;

  return (
    <AnimatePresence>
      {modalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ type: "spring" as const, stiffness: 350, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-3xl border border-white/60 bg-white/95 p-6 shadow-2xl backdrop-blur-xl"
          >
            {/* Header */}
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {modalMode === "create" ? "Nueva Suscripción" : "Editar Suscripción"}
                </h2>
                <div className="mt-1 flex items-center gap-1.5 text-[11px] text-amber-600">
                  <AlertTriangle size={12} />
                  Datos guardados localmente en este dispositivo
                </div>
              </div>
              <button
                onClick={closeModal}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
              >
                <X size={18} />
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
              {/* Name & Cost */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelBase}>
                    <Tag size={11} className="inline mr-1" />
                    Nombre del servicio *
                  </label>
                  <input
                    className={inputBase}
                    placeholder="Ej: Midjourney, ChatGPT Plus..."
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelBase}>
                    <CreditCard size={11} className="inline mr-1" />
                    Costo (€) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    className={inputBase}
                    placeholder="Ej: 20.00"
                    value={form.cost || ""}
                    onChange={(e) => updateField("cost", Number(e.target.value))}
                  />
                </div>
              </div>

              {/* Cycle & Status */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelBase}>
                    <CalendarClock size={11} className="inline mr-1" />
                    Ciclo de facturación
                  </label>
                  <select
                    className={inputBase}
                    value={form.cycle}
                    onChange={(e) => updateField("cycle", e.target.value as SubscriptionFormData["cycle"])}
                  >
                    {cycleOptions.map((c) => (
                      <option key={c} value={c}>
                        {CYCLE_LABELS[c]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelBase}>Estado</label>
                  <div className="grid grid-cols-3 gap-2">
                    {statusOptions.map((s) => {
                      const active = form.status === s;
                      const colors = {
                        active: active
                          ? "border-emerald-400 bg-emerald-50 text-emerald-700"
                          : "border-gray-200 bg-white text-gray-600 hover:border-emerald-200",
                        paused: active
                          ? "border-amber-400 bg-amber-50 text-amber-700"
                          : "border-gray-200 bg-white text-gray-600 hover:border-amber-200",
                        inactive: active
                          ? "border-gray-400 bg-gray-100 text-gray-700"
                          : "border-gray-200 bg-white text-gray-600 hover:border-gray-300",
                      };
                      return (
                        <button
                          key={s}
                          onClick={() => updateField("status", s)}
                          className={`rounded-xl border px-2 py-2 text-[11px] font-semibold transition-all ${colors[s]}`}
                        >
                          {STATUS_LABELS[s]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Credentials */}
              <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-4">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  Credenciales de acceso
                </p>
                <div className="space-y-3">
                  <div>
                    <label className={labelBase}>
                      <Mail size={11} className="inline mr-1" />
                      Email / Usuario
                    </label>
                    <input
                      type="email"
                      className={inputBase}
                      placeholder="usuario@ejemplo.com"
                      value={form.email}
                      onChange={(e) => updateField("email", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={labelBase}>
                      <Lock size={11} className="inline mr-1" />
                      Contraseña
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        className={`${inputBase} pr-10`}
                        placeholder="••••••••"
                        value={form.password}
                        onChange={(e) => updateField("password", e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* URL & Notes */}
              <div>
                <label className={labelBase}>
                  <Link2 size={11} className="inline mr-1" />
                  URL del servicio
                </label>
                <input
                  type="url"
                  className={inputBase}
                  placeholder="https://..."
                  value={form.url}
                  onChange={(e) => updateField("url", e.target.value)}
                />
              </div>
              <div>
                <label className={labelBase}>
                  <FileText size={11} className="inline mr-1" />
                  Notas
                </label>
                <textarea
                  className={`${inputBase} min-h-[60px] resize-y`}
                  placeholder="Notas adicionales sobre esta suscripción..."
                  value={form.notes}
                  onChange={(e) => updateField("notes", e.target.value)}
                />
              </div>
            </div>

            {/* Footer */}
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={closeModal}
                className="rounded-xl px-4 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
              >
                Cancelar
              </button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-colors hover:bg-blue-700"
              >
                <Save size={16} />
                {modalMode === "create" ? "Crear suscripción" : "Guardar cambios"}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
