"use client";

import { motion } from "framer-motion";
import { Pencil, Trash2, ExternalLink } from "lucide-react";
import { Subscription, SubscriptionStatus, STATUS_LABELS, CYCLE_LABELS } from "@/lib/types";

interface SubscriptionTableProps {
  subscriptions: Subscription[];
  onEdit: (sub: Subscription) => void;
  onDelete: (id: string) => void;
}

const statusStyles: Record<SubscriptionStatus, string> = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  paused: "bg-amber-50 text-amber-700 border-amber-200",
  inactive: "bg-gray-100 text-gray-600 border-gray-200",
};

const statusDot: Record<SubscriptionStatus, string> = {
  active: "bg-emerald-500",
  paused: "bg-amber-500",
  inactive: "bg-gray-400",
};

export default function SubscriptionTable({ subscriptions, onEdit, onDelete }: SubscriptionTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white/80 shadow-sm backdrop-blur-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/80">
              <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Servicio
              </th>
              <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Costo
              </th>
              <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Ciclo
              </th>
              <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Estado
              </th>
              <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                URL
              </th>
              <th className="px-5 py-3.5 text-right text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {subscriptions.map((sub, i) => (
              <motion.tr
                key={sub.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`group border-b border-gray-50 transition-colors hover:bg-blue-50/30 ${
                  i % 2 === 1 ? "bg-gray-50/30" : "bg-white"
                }`}
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-100 to-blue-50 text-sm font-bold text-blue-700">
                      {sub.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{sub.name}</p>
                      <p className="text-[11px] text-gray-500">{sub.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <span className="font-mono font-semibold text-gray-900">
                    {sub.cost.toFixed(2)}€
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span className="text-xs text-gray-600">{CYCLE_LABELS[sub.cycle]}</span>
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusStyles[sub.status]}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${statusDot[sub.status]}`} />
                    {STATUS_LABELS[sub.status]}
                  </span>
                </td>
                <td className="px-5 py-4">
                  {sub.url ? (
                    <a
                      href={sub.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
                    >
                      <ExternalLink size={11} />
                      Visitar
                    </a>
                  ) : (
                    <span className="text-xs text-gray-400">—</span>
                  )}
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      onClick={() => onEdit(sub)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-blue-50 hover:text-blue-600"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => onDelete(sub.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
            {subscriptions.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-sm text-gray-400">
                  No hay suscripciones para mostrar
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
