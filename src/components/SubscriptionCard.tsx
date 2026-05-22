"use client";

import { motion } from "framer-motion";
import { Pencil, Trash2, ExternalLink, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import {
  Subscription,
  SubscriptionStatus,
  STATUS_LABELS,
  CYCLE_LABELS,
} from "@/lib/types";

interface SubscriptionCardProps {
  subscription: Subscription;
  index: number;
  onEdit: (sub: Subscription) => void;
  onDelete: (id: string) => void;
}

const statusStyles: Record<SubscriptionStatus, string> = {
  active: "border-emerald-200 bg-emerald-50/60",
  paused: "border-amber-200 bg-amber-50/60",
  inactive: "border-gray-200 bg-gray-50/60",
};

const statusBadge: Record<SubscriptionStatus, string> = {
  active: "bg-emerald-100 text-emerald-700",
  paused: "bg-amber-100 text-amber-700",
  inactive: "bg-gray-200 text-gray-600",
};

const statusDot: Record<SubscriptionStatus, string> = {
  active: "bg-emerald-500 shadow-emerald-500/40",
  paused: "bg-amber-500 shadow-amber-500/40",
  inactive: "bg-gray-400",
};

export default function SubscriptionCard({
  subscription,
  index,
  onEdit,
  onDelete,
}: SubscriptionCardProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 14, scale: 0.97 }}
      transition={{ type: "spring" as const, stiffness: 300, damping: 24, delay: index * 0.05 }}
      whileHover={{ y: -3 }}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border p-5 shadow-sm backdrop-blur-xl transition-shadow hover:shadow-md ${statusStyles[subscription.status]}`}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-lg font-bold text-gray-800 shadow-sm">
              {subscription.name.charAt(0).toUpperCase()}
            </div>
            <span
              className={`absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full shadow-sm ring-2 ring-white ${statusDot[subscription.status]}`}
            />
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-gray-900">{subscription.name}</h3>
            <p className="text-[11px] text-gray-500">{CYCLE_LABELS[subscription.cycle]}</p>
          </div>
        </div>
        <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            onClick={() => onEdit(subscription)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-white hover:text-blue-600"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={() => onDelete(subscription.id)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-white hover:text-red-600"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Cost */}
      <div className="mt-4">
        <span className="font-mono text-xl font-bold text-gray-900">
          {subscription.cost.toFixed(2)}€
        </span>
        <span className="ml-1 text-[11px] text-gray-500">
          {subscription.cycle === "monthly" ? "/mes" : subscription.cycle === "quarterly" ? "/trimestre" : "/año"}
        </span>
      </div>

      {/* Credentials preview */}
      <div className="mt-3 space-y-1.5 rounded-xl bg-white/60 p-3">
        {subscription.email && (
          <div className="flex items-center gap-2 text-[11px] text-gray-600">
            <span className="w-10 shrink-0 text-gray-400">User</span>
            <span className="truncate font-mono">{subscription.email}</span>
          </div>
        )}
        {subscription.password && (
          <div className="flex items-center gap-2 text-[11px]">
            <span className="w-10 shrink-0 text-gray-400">Pass</span>
            <span className="font-mono text-gray-600">
              {showPassword ? subscription.password : "••••••••"}
            </span>
            <button
              onClick={() => setShowPassword(!showPassword)}
              className="ml-auto text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff size={12} /> : <Eye size={12} />}
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-4 flex items-center justify-between">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${statusBadge[subscription.status]}`}
        >
          {STATUS_LABELS[subscription.status]}
        </span>
        {subscription.url && (
          <a
            href={subscription.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] text-blue-600 hover:underline"
          >
            <ExternalLink size={10} />
            Visitar
          </a>
        )}
      </div>
    </motion.div>
  );
}
