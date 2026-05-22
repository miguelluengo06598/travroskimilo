"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Plus,
  X,
  SlidersHorizontal,
  Wallet,
  LayoutGrid,
  Table2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  SubscriptionStatus,
  STATUS_LABELS,
} from "@/lib/types";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";
import BudgetSummary from "./BudgetSummary";
import BudgetChart from "./BudgetChart";
import SubscriptionCard from "./SubscriptionCard";
import SubscriptionForm from "./SubscriptionForm";
import SubscriptionTable from "./SubscriptionTable";

export default function SubscriptionList() {
  const {
    subscriptions,
    budget,
    setBudget,
    openCreateModal,
    openEditModal,
    deleteSubscription,
  } = useSubscriptionStore();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<SubscriptionStatus | "all">("all");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [budgetEdit, setBudgetEdit] = useState(false);
  const [budgetValue, setBudgetValue] = useState(String(budget));

  const filtered = subscriptions.filter((s) => {
    const q = search.toLowerCase().trim();
    const matchesSearch =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.notes.toLowerCase().includes(q);
    const matchesStatus = statusFilter === "all" || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleBudgetSave = () => {
    const val = Number(budgetValue);
    if (isNaN(val) || val < 0) {
      toast.error("Presupuesto inválido");
      return;
    }
    setBudget(val);
    setBudgetEdit(false);
    toast.success("Presupuesto actualizado");
  };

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
            Gestiona tus herramientas, servicios y presupuesto mensual
          </p>
          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar servicios..."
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
              onClick={openCreateModal}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 hover:bg-blue-700"
            >
              <Plus size={16} />
              <span className="hidden sm:inline">Nueva</span>
            </motion.button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            <SlidersHorizontal size={11} />
            Filtrar
          </span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as SubscriptionStatus | "all")}
            className="h-8 rounded-lg border border-gray-200 bg-white px-2.5 text-xs text-gray-700 outline-none focus:border-blue-400"
          >
            <option value="all">Todos los estados</option>
            <option value="active">Activa</option>
            <option value="paused">Pausada</option>
            <option value="inactive">Inactiva</option>
          </select>

          <div className="ml-auto flex items-center gap-2">
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5">
              <Wallet size={13} className="text-gray-400" />
              {budgetEdit ? (
                <>
                  <input
                    type="number"
                    className="w-20 bg-transparent text-xs font-mono font-semibold text-gray-900 outline-none"
                    value={budgetValue}
                    onChange={(e) => setBudgetValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleBudgetSave();
                      if (e.key === "Escape") setBudgetEdit(false);
                    }}
                    autoFocus
                  />
                  <span className="text-xs text-gray-500">€</span>
                </>
              ) : (
                <button
                  onClick={() => {
                    setBudgetValue(String(budget));
                    setBudgetEdit(true);
                  }}
                  className="text-xs font-mono font-semibold text-gray-700 hover:text-blue-600"
                >
                  Presupuesto: {budget.toFixed(0)}€
                </button>
              )}
            </div>
            <div className="flex rounded-lg border border-gray-200 bg-white p-0.5">
              <button
                onClick={() => setViewMode("cards")}
                className={`rounded-md p-1.5 transition-colors ${
                  viewMode === "cards" ? "bg-gray-100 text-gray-900" : "text-gray-400 hover:text-gray-600"
                }`}
              >
                <LayoutGrid size={14} />
              </button>
              <button
                onClick={() => setViewMode("table")}
                className={`rounded-md p-1.5 transition-colors ${
                  viewMode === "table" ? "bg-gray-100 text-gray-900" : "text-gray-400 hover:text-gray-600"
                }`}
              >
                <Table2 size={14} />
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* Budget Metrics */}
          <BudgetSummary />

          {/* Chart + something */}
          {subscriptions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="flex flex-col items-center justify-center rounded-2xl border border-gray-200/80 bg-white/80 p-6 shadow-sm backdrop-blur-xl sm:flex-row sm:gap-10"
            >
              <BudgetChart />
              <div className="mt-4 space-y-2 sm:mt-0">
                <p className="text-sm font-semibold text-gray-700">Distribución mensual</p>
                <p className="max-w-xs text-xs leading-relaxed text-gray-500">
                  Este gráfico muestra cómo se distribuye tu presupuesto entre suscripciones activas, pausadas e inactivas.
                </p>
              </div>
            </motion.div>
          )}

          {/* Subscriptions list */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900">
                {filtered.length} {filtered.length === 1 ? "suscripción" : "suscripciones"}
              </h3>
            </div>

            {filtered.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center rounded-2xl border border-gray-200/80 bg-white/80 py-16 text-center shadow-sm backdrop-blur-xl"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                  <Wallet size={28} />
                </div>
                <h3 className="mt-4 text-base font-semibold text-gray-900">
                  {search || statusFilter !== "all" ? "Ninguna suscripción coincide" : "Aún no hay suscripciones"}
                </h3>
                <p className="mt-1 max-w-xs text-sm text-gray-500">
                  {search || statusFilter !== "all"
                    ? "Prueba con otros filtros o limpia la búsqueda."
                    : "Añade tu primera suscripción para empezar a controlar tu presupuesto."}
                </p>
                {!search && statusFilter === "all" && (
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={openCreateModal}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 hover:bg-blue-700"
                  >
                    <Plus size={16} />
                    Añadir suscripción
                  </motion.button>
                )}
              </motion.div>
            ) : viewMode === "cards" ? (
              <motion.div layout className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <AnimatePresence>
                  {filtered.map((sub, i) => (
                    <SubscriptionCard
                      key={sub.id}
                      subscription={sub}
                      index={i}
                      onEdit={(s) => openEditModal(s.id)}
                      onDelete={(id) => {
                        if (window.confirm("¿Eliminar esta suscripción?")) {
                          deleteSubscription(id);
                          toast.success("Suscripción eliminada");
                        }
                      }}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            ) : (
              <SubscriptionTable
                subscriptions={filtered}
                onEdit={(sub) => openEditModal(sub.id)}
                onDelete={(id) => {
                  if (window.confirm("¿Eliminar esta suscripción?")) {
                    deleteSubscription(id);
                    toast.success("Suscripción eliminada");
                  }
                }}
              />
            )}
          </div>
        </div>
      </div>

      <SubscriptionForm />
    </div>
  );
}
