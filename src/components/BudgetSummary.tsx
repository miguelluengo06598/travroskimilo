"use client";

import { motion, useSpring, useTransform, MotionValue } from "framer-motion";
import { Euro, TrendingUp, PiggyBank, AlertTriangle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";

function AnimatedNumber({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  const [display, setDisplay] = useState("0");
  const spring = useSpring(0, { stiffness: 60, damping: 20 });
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  useEffect(() => {
    const unsubscribe = spring.on("change", (latest) => {
      setDisplay(latest.toFixed(2));
    });
    return () => unsubscribe();
  }, [spring]);

  return (
    <span ref={ref} className="font-mono">
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

export default function BudgetSummary() {
  const { budget, getMonthlyTotal, getAvailable, getPercentageUsed } = useSubscriptionStore();
  const total = getMonthlyTotal();
  const available = getAvailable();
  const percentage = getPercentageUsed();
  const exceeded = total > budget;

  return (
    <div className="space-y-5">
      {/* Warning banner */}
      {exceeded && (
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring" as const, stiffness: 400, damping: 20 }}
          className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-3.5 text-red-700 shadow-sm"
        >
          <motion.div
            animate={{ rotate: [0, -8, 8, -8, 0] }}
            transition={{ repeat: Infinity, repeatDelay: 3, duration: 0.5 }}
          >
            <AlertTriangle size={20} />
          </motion.div>
          <p className="text-sm font-semibold">
            ¡Has excedido tu presupuesto mensual en {(total - budget).toFixed(2)}€!
          </p>
        </motion.div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Total */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="relative overflow-hidden rounded-2xl border border-gray-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Total Mensual
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                <AnimatedNumber value={total} suffix="€" />
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 shadow-sm">
              <Euro size={20} />
            </div>
          </div>
        </motion.div>

        {/* Available */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative overflow-hidden rounded-2xl border border-gray-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Disponible
              </p>
              <p className={`mt-1 text-2xl font-bold ${exceeded ? "text-red-600" : "text-emerald-600"}`}>
                <AnimatedNumber value={available} suffix="€" />
              </p>
            </div>
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl shadow-sm ${
                exceeded ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"
              }`}
            >
              <PiggyBank size={20} />
            </div>
          </div>
        </motion.div>

        {/* Percentage */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="relative overflow-hidden rounded-2xl border border-gray-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                % Gastado
              </p>
              <p className={`mt-1 text-2xl font-bold ${exceeded ? "text-red-600" : "text-gray-900"}`}>
                <AnimatedNumber value={percentage} suffix="%" />
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600 shadow-sm">
              <TrendingUp size={20} />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Progress bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl border border-gray-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl"
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-semibold text-gray-700">
            Presupuesto usado ({total.toFixed(2)}€ / {budget.toFixed(2)}€)
          </span>
          <span className={`text-xs font-bold ${exceeded ? "text-red-600" : "text-gray-500"}`}>
            {percentage.toFixed(1)}%
          </span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-gray-100">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, percentage)}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className={`h-full rounded-full ${
              exceeded
                ? "bg-red-500"
                : percentage > 80
                ? "bg-amber-500"
                : percentage > 50
                ? "bg-blue-500"
                : "bg-emerald-500"
            }`}
          />
        </div>
      </motion.div>
    </div>
  );
}
