"use client";

import { motion } from "framer-motion";
import { STATUS_LABELS } from "@/lib/types";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";

const COLORS: Record<string, string> = {
  active: "#10b981",
  paused: "#f59e0b",
  inactive: "#9ca3af",
};

export default function BudgetChart() {
  const distribution = useSubscriptionStore((s) => s.getDistribution());
  const total = distribution.reduce((sum, d) => sum + d.value, 0);

  // Simple SVG doughnut
  const size = 160;
  const stroke = 24;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          {/* Background ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#f3f4f6"
            strokeWidth={stroke}
          />
          {/* Segments */}
          {distribution.map((d) => {
            if (d.value <= 0) return null;
            const seg = (d.value / total) * circumference;
            const dash = `${seg} ${circumference - seg}`;
            const el = (
              <motion.circle
                key={d.status}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={COLORS[d.status]}
                strokeWidth={stroke}
                strokeDasharray={dash}
                strokeDashoffset={-offset}
                strokeLinecap="round"
                initial={{ strokeDasharray: `0 ${circumference}` }}
                animate={{ strokeDasharray: dash }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            );
            offset += seg;
            return el;
          })}
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold text-gray-900">{total.toFixed(0)}€</span>
          <span className="text-[10px] font-medium text-gray-500">/mes</span>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        {distribution.map((d) => (
          <div key={d.status} className="flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: COLORS[d.status] }}
            />
            <span className="text-xs text-gray-600">
              {STATUS_LABELS[d.status]} ({d.count})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
