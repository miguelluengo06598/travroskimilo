"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Pencil, Trash2, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { useState, useMemo } from "react";
import { toast } from "sonner";
import { VideoMetrics, AnalyticsPlatform, ANALYTICS_PLATFORMS } from "@/lib/types";
import { useAnalyticsStore } from "@/stores/useAnalyticsStore";

type SortKey = keyof VideoMetrics | null;
type SortDir = "asc" | "desc";

interface AnalyticsTableProps {
  videos: VideoMetrics[];
  onEdit: (video: VideoMetrics) => void;
  onDelete: (id: string) => void;
}

const platformBadge: Record<string, string> = {
  TikTok: "bg-gray-900 text-white",
  Instagram: "bg-gradient-to-r from-pink-500 to-violet-500 text-white",
  YouTube: "bg-red-500 text-white",
  Facebook: "bg-blue-500 text-white",
};

export default function AnalyticsTable({ videos, onEdit, onDelete }: AnalyticsTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>(null);
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const sorted = useMemo(() => {
    if (!sortKey) return videos;
    const sortedArr = [...videos];
    sortedArr.sort((a, b) => {
      const aVal = a[sortKey] ?? 0;
      const bVal = b[sortKey] ?? 0;
      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortDir === "asc" ? aVal - bVal : bVal - aVal;
      }
      return 0;
    });
    return sortedArr;
  }, [videos, sortKey, sortDir]);

  const SortIcon = ({ colKey }: { colKey: SortKey }) => {
    if (sortKey !== colKey) return <ArrowUpDown size={12} className="text-gray-300" />;
    return sortDir === "asc" ? <ArrowUp size={12} className="text-blue-600" /> : <ArrowDown size={12} className="text-blue-600" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white/80 shadow-sm backdrop-blur-xl"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/80">
              {[
                { key: "platform" as SortKey, label: "Plataforma" },
                { key: "title" as SortKey, label: "Título" },
                { key: "views" as SortKey, label: "Vistas" },
                { key: "likes" as SortKey, label: "Likes" },
                { key: "comments" as SortKey, label: "Comentarios" },
                { key: "shares" as SortKey, label: "Shares" },
                { key: "engagementRate" as SortKey, label: "Engagement %" },
                { key: "date" as SortKey, label: "Fecha" },
                { key: null, label: "" },
              ].map((col) => (
                <th
                  key={col.label || "actions"}
                  onClick={() => col.key && handleSort(col.key)}
                  className={`px-4 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 ${
                    col.key ? "cursor-pointer select-none hover:text-gray-700" : ""
                  }`}
                >
                  <div className="flex items-center gap-1">
                    {col.label}
                    {col.key && <SortIcon colKey={col.key} />}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {sorted.map((video, i) => (
                <motion.tr
                  key={video.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ delay: i * 0.02 }}
                  className={`group border-b border-gray-50 transition-colors hover:bg-blue-50/20 ${
                    i % 2 === 1 ? "bg-gray-50/30" : "bg-white"
                  }`}
                >
                  <td className="px-4 py-3.5">
                    <span className={`inline-block rounded-lg px-2 py-1 text-[10px] font-bold ${platformBadge[video.platform] || "bg-gray-100 text-gray-700"}`}>
                      {video.platform}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="max-w-[200px] truncate text-sm font-medium text-gray-900">{video.title}</p>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-gray-700">{video.views.toLocaleString("es-ES")}</td>
                  <td className="px-4 py-3.5 font-mono text-xs text-gray-700">{video.likes.toLocaleString("es-ES")}</td>
                  <td className="px-4 py-3.5 font-mono text-xs text-gray-700">{video.comments.toLocaleString("es-ES")}</td>
                  <td className="px-4 py-3.5 font-mono text-xs text-gray-700">{video.shares.toLocaleString("es-ES")}</td>
                  <td className="px-4 py-3.5">
                    <span className="font-mono text-xs font-semibold text-emerald-600">
                      {video.engagementRate?.toFixed(2)}%
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-gray-500">
                    {new Date(video.date).toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" })}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <button
                        onClick={() => onEdit(video)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-blue-50 hover:text-blue-600"
                        aria-label="Editar"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => onDelete(video.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                        aria-label="Eliminar"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
            {sorted.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-sm text-gray-400">
                  No hay videos registrados
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
