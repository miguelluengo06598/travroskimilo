"use client";

import { motion } from "framer-motion";
import { TrendingUp, Eye, Heart, Users, Play } from "lucide-react";
import { PlatformMetrics } from "@/lib/types";

interface PlatformMetricCardProps {
  metrics: PlatformMetrics;
  index: number;
}

const platformStyles: Record<string, { gradient: string; iconBg: string; accent: string }> = {
  TikTok: {
    gradient: "from-gray-900 to-black",
    iconBg: "bg-gray-900",
    accent: "text-white",
  },
  Instagram: {
    gradient: "from-pink-500 to-violet-500",
    iconBg: "bg-gradient-to-br from-pink-500 to-violet-500",
    accent: "text-white",
  },
  YouTube: {
    gradient: "from-red-500 to-red-600",
    iconBg: "bg-red-500",
    accent: "text-white",
  },
  Facebook: {
    gradient: "from-blue-500 to-blue-600",
    iconBg: "bg-blue-500",
    accent: "text-white",
  },
};

export default function PlatformMetricCard({ metrics, index }: PlatformMetricCardProps) {
  const style = platformStyles[metrics.platform] || platformStyles.Facebook;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: index * 0.08, duration: 0.35, ease: "easeOut" }}
      whileHover={{ scale: 1.01, transition: { duration: 0.2 } }}
      className="relative overflow-hidden rounded-2xl border border-white/60 bg-white/70 p-5 shadow-sm backdrop-blur-xl transition-shadow hover:shadow-md"
    >
      {/* Top accent bar */}
      <div className={`absolute left-0 right-0 top-0 h-1.5 bg-gradient-to-r ${style.gradient}`} />

      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${style.iconBg} text-white shadow-md`}>
            <Play size={18} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-900">{metrics.platform}</h3>
            <p className="text-[11px] text-gray-500">{metrics.totalVideos} videos</p>
          </div>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-gray-50 px-2 py-1 text-[10px] font-bold text-gray-600">
          <TrendingUp size={10} />
          {metrics.avgEngagement}%
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-gray-50/80 p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-medium text-gray-500">
            <Eye size={11} />
            Vistas
          </div>
          <p className="mt-1 font-mono text-sm font-bold text-gray-900">
            {metrics.totalViews.toLocaleString("es-ES")}
          </p>
        </div>
        <div className="rounded-xl bg-gray-50/80 p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-medium text-gray-500">
            <Heart size={11} />
            Likes
          </div>
          <p className="mt-1 font-mono text-sm font-bold text-gray-900">
            {metrics.totalLikes.toLocaleString("es-ES")}
          </p>
        </div>
        <div className="rounded-xl bg-gray-50/80 p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-medium text-gray-500">
            <Users size={11} />
            Seguidores
          </div>
          <p className="mt-1 font-mono text-sm font-bold text-gray-900">
            {metrics.currentFollowers.toLocaleString("es-ES")}
          </p>
        </div>
        <div className="rounded-xl bg-gray-50/80 p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-medium text-gray-500">
            <TrendingUp size={11} />
            Engagement
          </div>
          <p className="mt-1 font-mono text-sm font-bold text-gray-900">
            {metrics.avgEngagement}%
          </p>
        </div>
      </div>
    </motion.div>
  );
}
