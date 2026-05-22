"use client";

import { motion } from "framer-motion";
import {
  Users,
  Clapperboard,
  Lightbulb,
  CreditCard,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Download,
} from "lucide-react";
import { useCharacterStore } from "@/stores/useCharacterStore";
import { useScriptStore } from "@/stores/useScriptStore";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";
const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const item = {
  hidden: { y: 16, opacity: 0 },
  show: {
    y: 0,
    opacity: 1,
    transition: { type: "spring" as const, stiffness: 300, damping: 24 },
  },
};

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  trend,
  trendUp,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ElementType;
  color: string;
  trend?: string;
  trendUp?: boolean;
}) {
  const colorClasses: Record<string, string> = {
    blue: "from-blue-400 to-blue-600 shadow-blue-500/20",
    emerald: "from-emerald-400 to-emerald-600 shadow-emerald-500/20",
    amber: "from-amber-400 to-amber-600 shadow-amber-500/20",
    violet: "from-violet-400 to-violet-600 shadow-violet-500/20",
  };

  return (
    <motion.div
      variants={item}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="group relative overflow-hidden rounded-2xl border border-white/60 bg-white/70 p-5 shadow-sm backdrop-blur-xl transition-shadow hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
            {title}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-gray-900">{value}</p>
          <div className="mt-1 flex items-center gap-1.5">
            {trend && (
              <span
                className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  trendUp
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {trendUp ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
                {trend}
              </span>
            )}
            <p className="text-[11px] text-gray-500">{subtitle}</p>
          </div>
        </div>
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${colorClasses[color]} text-white shadow-lg`}
        >
          <Icon size={20} />
        </div>
      </div>
    </motion.div>
  );
}

function PlatformTable() {
  const platforms = [
    { name: "TikTok", videos: 12, views: "45.2k", engagement: "8.4%", status: "Activo", statusColor: "bg-emerald-50 text-emerald-700" },
    { name: "Instagram", videos: 8, views: "32.1k", engagement: "6.2%", status: "Activo", statusColor: "bg-emerald-50 text-emerald-700" },
    { name: "YouTube", videos: 5, views: "18.7k", engagement: "4.1%", status: "En crecimiento", statusColor: "bg-blue-50 text-blue-700" },
    { name: "Facebook", videos: 3, views: "5.4k", engagement: "2.8%", status: "Pausado", statusColor: "bg-amber-50 text-amber-700" },
  ];

  return (
    <motion.div
      variants={item}
      className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white/80 shadow-sm backdrop-blur-xl"
    >
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
        <div>
          <h3 className="text-sm font-bold text-gray-900">Rendimiento por plataforma</h3>
          <p className="text-[11px] text-gray-500">Últimos 30 días</p>
        </div>
        <button className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-[11px] font-medium text-gray-600 shadow-sm transition-colors hover:border-blue-300 hover:text-blue-600">
          <Download size={12} />
          Exportar CSV
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-50 bg-gray-50/50">
              <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Plataforma
              </th>
              <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Videos
              </th>
              <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Vistas
              </th>
              <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Engagement
              </th>
              <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Estado
              </th>
            </tr>
          </thead>
          <tbody>
            {platforms.map((p, i) => (
              <motion.tr
                key={p.name}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + i * 0.06 }}
                className="border-b border-gray-50 transition-colors hover:bg-blue-50/20"
              >
                <td className="px-5 py-3.5 font-semibold text-gray-900">{p.name}</td>
                <td className="px-5 py-3.5 font-mono text-xs text-gray-600">{p.videos}</td>
                <td className="px-5 py-3.5 font-mono text-xs text-gray-600">{p.views}</td>
                <td className="px-5 py-3.5 font-mono text-xs text-gray-600">{p.engagement}</td>
                <td className="px-5 py-3.5">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${p.statusColor}`}>
                    {p.status}
                  </span>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const { characters } = useCharacterStore();
  const { scripts } = useScriptStore();
  const { subscriptions, getMonthlyTotal } = useSubscriptionStore();

  const monthlyCost = getMonthlyTotal();
  const totalBudget = useSubscriptionStore.getState().budget;

  return (
    <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="mx-auto max-w-6xl space-y-8"
      >
        {/* Welcome */}
        <motion.div variants={item}>
          <h2 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
            ¡Bienvenido de vuelta! 👋
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Aquí tienes el resumen de tu universo de contenido
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Personajes"
            value={String(characters.length)}
            subtitle={`${characters.filter((c) => c.tags.length > 0).length} con tags`}
            icon={Users}
            color="blue"
            trend="+12%"
            trendUp
          />
          <StatCard
            title="Guiones"
            value={String(scripts.length)}
            subtitle={`${scripts.filter((s) => s.status === "ready").length} listos`}
            icon={Clapperboard}
            color="emerald"
            trend="+5%"
            trendUp
          />
          <StatCard
            title="Ideas"
            value="24"
            subtitle="3 en desarrollo"
            icon={Lightbulb}
            color="amber"
            trend="-2%"
            trendUp={false}
          />
          <StatCard
            title="Suscripciones"
            value={`${monthlyCost.toFixed(0)}€`}
            subtitle={`de ${totalBudget.toFixed(0)}€/mes`}
            icon={CreditCard}
            color="violet"
            trend="+8%"
            trendUp={false}
          />
        </div>

        {/* Secondary metrics */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Activity feed */}
          <motion.div
            variants={item}
            className="rounded-2xl border border-gray-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl lg:col-span-1"
          >
            <div className="mb-4 flex items-center gap-2">
              <Activity size={16} className="text-blue-500" />
              <h3 className="text-sm font-bold text-gray-900">Actividad reciente</h3>
            </div>
            <div className="space-y-3">
              {scripts.slice(0, 3).map((s, i) => (
                <div key={s.id} className="flex items-start gap-3">
                  <div className="mt-0.5 h-2 w-2 rounded-full bg-blue-400" />
                  <div>
                    <p className="text-xs font-medium text-gray-800">Guión actualizado</p>
                    <p className="text-[11px] text-gray-500">{s.title}</p>
                  </div>
                  <span className="ml-auto text-[10px] text-gray-400">
                    {new Date(s.updatedAt).toLocaleDateString("es-ES", { day: "numeric", month: "short" })}
                  </span>
                </div>
              ))}
              {scripts.length === 0 && (
                <p className="text-xs text-gray-400">Sin actividad reciente</p>
              )}
            </div>
          </motion.div>

          {/* Quick tip */}
          <motion.div
            variants={item}
            className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/80 to-white p-5 shadow-sm backdrop-blur-xl lg:col-span-2"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                <TrendingUp size={20} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-900">Consejo del día</h3>
                <p className="mt-1 text-xs leading-relaxed text-gray-600">
                  Los videos con personajes bien definidos aumentan un <strong>34%</strong> el engagement.
                  Dedica tiempo a perfeccionar los perfiles de tus personajes antes de grabar.
                </p>
                <div className="mt-3 flex gap-2">
                  <span className="rounded-md bg-white px-2 py-1 text-[10px] font-medium text-blue-700 shadow-sm ring-1 ring-blue-100">
                    Personajes
                  </span>
                  <span className="rounded-md bg-white px-2 py-1 text-[10px] font-medium text-blue-700 shadow-sm ring-1 ring-blue-100">
                    Engagement
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Platform performance */}
        <PlatformTable />
    </motion.div>
  );
}
