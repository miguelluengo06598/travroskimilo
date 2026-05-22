"use client";

import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  color: "blue" | "emerald" | "amber" | "violet" | "rose";
  index?: number;
}

const colorMap = {
  blue: { bg: "bg-blue-50", text: "text-blue-700", icon: "text-blue-600", gradient: "from-blue-400 to-blue-600" },
  emerald: { bg: "bg-emerald-50", text: "text-emerald-700", icon: "text-emerald-600", gradient: "from-emerald-400 to-emerald-600" },
  amber: { bg: "bg-amber-50", text: "text-amber-700", icon: "text-amber-600", gradient: "from-amber-400 to-amber-600" },
  violet: { bg: "bg-violet-50", text: "text-violet-700", icon: "text-violet-600", gradient: "from-violet-400 to-violet-600" },
  rose: { bg: "bg-rose-50", text: "text-rose-700", icon: "text-rose-600", gradient: "from-rose-400 to-rose-600" },
};

export default function MetricCard({ title, value, subtitle, icon: Icon, color, index = 0 }: MetricCardProps) {
  const c = colorMap[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className="relative overflow-hidden rounded-2xl border border-white/60 bg-white/70 p-5 shadow-sm backdrop-blur-xl transition-shadow hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">{title}</p>
          <p className="mt-1 font-mono text-2xl font-bold text-gray-900">{value}</p>
          {subtitle && <p className="mt-0.5 text-[11px] text-gray-500">{subtitle}</p>}
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${c.gradient} text-white shadow-lg`}>
          <Icon size={20} />
        </div>
      </div>
    </motion.div>
  );
}
