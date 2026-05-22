"use client";

import { motion } from "framer-motion";
import {
  Plus,
  Search,
  X,
  Download,
  Eye,
  Users,
  TrendingUp,
  BarChart3,
  BarChart3Icon,
} from "lucide-react";
import { useState, useMemo } from "react";
import { toast } from "sonner";
import { ANALYTICS_PLATFORMS } from "@/lib/types";
import { useAnalyticsStore } from "@/stores/useAnalyticsStore";
import MetricCard from "@/components/Cards/MetricCard";
import PlatformMetricCard from "@/components/Cards/PlatformMetricCard";
import AnalyticsTable from "@/components/Features/AnalyticsTable";
import AnalyticsCharts from "@/components/Features/AnalyticsCharts";
import AnalyticsModal from "@/components/Modals/AnalyticsModal";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const item = {
  hidden: { y: 14, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 300, damping: 24 } },
};

export default function AnalyticsPage() {
  const {
    videos,
    openCreateModal,
    openEditModal,
    deleteVideo,
    getMetricsByPlatform,
    getAllMetrics,
    searchVideos,
    exportToCSV,
  } = useAnalyticsStore();

  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState<string>("all");
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");

  const global = getAllMetrics();

  const filteredVideos = useMemo(() => {
    let result = searchVideos(search);
    if (platformFilter !== "all") {
      result = result.filter((v) => v.platform === platformFilter);
    }
    if (dateStart) {
      result = result.filter((v) => v.date >= dateStart);
    }
    if (dateEnd) {
      result = result.filter((v) => v.date <= dateEnd);
    }
    return result;
  }, [videos, search, platformFilter, dateStart, dateEnd, searchVideos]);

  const handleExportCSV = () => {
    const csv = exportToCSV();
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `analytics-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("CSV descargado 📥");
  };

  const resetFilters = () => {
    setSearch("");
    setPlatformFilter("all");
    setDateStart("");
    setDateEnd("");
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="mx-auto max-w-7xl space-y-6"
    >
      {/* Toolbar */}
      <motion.div
        variants={item}
        className="flex flex-col gap-4 rounded-2xl border border-gray-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            {filteredVideos.length} {filteredVideos.length === 1 ? "video" : "videos"} registrados
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por título..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 w-full rounded-xl border border-gray-200 bg-gray-50/80 pl-9 pr-8 text-sm text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-500/10"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-gray-400 hover:bg-gray-100"
                >
                  <X size={12} />
                </button>
              )}
            </div>
            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className="h-9 rounded-xl border border-gray-200 bg-white px-3 text-xs text-gray-700 outline-none focus:border-blue-400"
            >
              <option value="all">Todas las plataformas</option>
              {ANALYTICS_PLATFORMS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={dateStart}
              onChange={(e) => setDateStart(e.target.value)}
              className="h-9 rounded-xl border border-gray-200 bg-white px-3 text-xs text-gray-700 outline-none focus:border-blue-400"
            />
            <input
              type="date"
              value={dateEnd}
              onChange={(e) => setDateEnd(e.target.value)}
              className="h-9 rounded-xl border border-gray-200 bg-white px-3 text-xs text-gray-700 outline-none focus:border-blue-400"
            />
            {(search || platformFilter !== "all" || dateStart || dateEnd) && (
              <button
                onClick={resetFilters}
                className="rounded-lg px-2 py-1.5 text-xs font-medium text-gray-500 hover:bg-gray-100"
              >
                Reset
              </button>
            )}
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 shadow-sm transition-colors hover:border-blue-300 hover:text-blue-600"
            >
              <Download size={13} />
              CSV
            </button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-500/25 transition-colors hover:bg-blue-700"
            >
              <Plus size={14} />
              Registrar
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Global Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total Vistas"
          value={global.totalViews.toLocaleString("es-ES")}
          subtitle={`${global.totalVideos} videos`}
          icon={Eye}
          color="blue"
          index={0}
        />
        <MetricCard
          title="Seguidores Totales"
          value={global.totalFollowers.toLocaleString("es-ES")}
          subtitle={`Top: ${global.topPlatform || "—"}`}
          icon={Users}
          color="violet"
          index={1}
        />
        <MetricCard
          title="Engagement Promedio"
          value={`${global.avgEngagementRate}%`}
          subtitle="Todas las plataformas"
          icon={TrendingUp}
          color="emerald"
          index={2}
        />
        <MetricCard
          title="Video Más Visto"
          value={global.mostViewedVideo ? `${global.mostViewedVideo.views.toLocaleString("es-ES")}` : "—"}
          subtitle={global.mostViewedVideo?.title.slice(0, 25) + "..." || "Sin datos"}
          icon={BarChart3}
          color="rose"
          index={3}
        />
      </div>

      {/* Platform Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ANALYTICS_PLATFORMS.map((p, i) => (
          <PlatformMetricCard
            key={p.id}
            metrics={getMetricsByPlatform(p.id)}
            index={i}
          />
        ))}
      </div>

      {/* Charts */}
      <AnalyticsCharts videos={filteredVideos} />

      {/* Table */}
      <AnalyticsTable
        videos={filteredVideos}
        onEdit={(video) => openEditModal(video.id)}
        onDelete={(id) => {
          if (window.confirm("¿Eliminar este registro?")) {
            deleteVideo(id);
            toast.success("Registro eliminado");
          }
        }}
      />

      <AnalyticsModal />
    </motion.div>
  );
}
