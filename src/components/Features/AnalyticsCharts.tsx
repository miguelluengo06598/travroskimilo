"use client";

import { motion } from "framer-motion";
import { VideoMetrics, AnalyticsPlatform, ANALYTICS_PLATFORMS } from "@/lib/types";

interface AnalyticsChartsProps {
  videos: VideoMetrics[];
}

const COLORS: Record<string, string> = {
  TikTok: "#111827",
  Instagram: "#ec4899",
  YouTube: "#ef4444",
  Facebook: "#3b82f6",
};

export default function AnalyticsCharts({ videos }: AnalyticsChartsProps) {
  if (videos.length === 0) return null;

  // --- Bar Chart: Views by Platform ---
  const platformViews: Record<string, number> = {};
  videos.forEach((v) => {
    platformViews[v.platform] = (platformViews[v.platform] || 0) + v.views;
  });
  const barPlatforms = Object.keys(platformViews);
  const maxViews = Math.max(...Object.values(platformViews), 1);

  // --- Line Chart: Followers over time ---
  const dateFollowers: Record<string, Record<string, number>> = {};
  videos.forEach((v) => {
    if (!dateFollowers[v.date]) dateFollowers[v.date] = {};
    dateFollowers[v.date][v.platform] = Math.max(
      dateFollowers[v.date][v.platform] || 0,
      v.followers
    );
  });
  const sortedDates = Object.keys(dateFollowers).sort();
  const linePlatforms = ANALYTICS_PLATFORMS.map((p) => p.id);
  const maxFollowers = Math.max(
    ...videos.map((v) => v.followers),
    1
  );

  // --- Pie Chart: Engagement distribution ---
  const platformEngagement: Record<string, number> = {};
  const platformCounts: Record<string, number> = {};
  videos.forEach((v) => {
    platformEngagement[v.platform] = (platformEngagement[v.platform] || 0) + (v.engagementRate || 0);
    platformCounts[v.platform] = (platformCounts[v.platform] || 0) + 1;
  });
  const pieData = Object.entries(platformEngagement).map(([platform, total]) => ({
    platform,
    value: platformCounts[platform] ? total / platformCounts[platform] : 0,
  }));
  const pieTotal = pieData.reduce((s, d) => s + d.value, 0) || 1;

  const chartWidth = 280;
  const chartHeight = 140;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {/* Bar Chart */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="rounded-2xl border border-gray-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl"
      >
        <h3 className="mb-4 text-sm font-bold text-gray-900">Visualizaciones por plataforma</h3>
        <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full">
          {barPlatforms.map((platform, i) => {
            const barWidth = 40;
            const gap = (chartWidth - barPlatforms.length * barWidth) / (barPlatforms.length + 1);
            const x = gap + i * (barWidth + gap);
            const h = (platformViews[platform] / maxViews) * (chartHeight - 30);
            const y = chartHeight - h - 20;
            return (
              <motion.g key={platform}>
                <motion.rect
                  x={x}
                  y={chartHeight - 20}
                  width={barWidth}
                  height={0}
                  rx={6}
                  fill={COLORS[platform] || "#9ca3af"}
                  initial={{ height: 0, y: chartHeight - 20 }}
                  animate={{ height: h, y }}
                  transition={{ duration: 0.6, delay: i * 0.1, ease: "easeOut" }}
                />
                <text x={x + barWidth / 2} y={chartHeight - 4} textAnchor="middle" fontSize="10" fill="#6b7280">
                  {platform.slice(0, 4)}
                </text>
                <text x={x + barWidth / 2} y={y - 6} textAnchor="middle" fontSize="9" fill="#374151" fontWeight="600">
                  {(platformViews[platform] / 1000).toFixed(1)}k
                </text>
              </motion.g>
            );
          })}
        </svg>
      </motion.div>

      {/* Line Chart */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="rounded-2xl border border-gray-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl"
      >
        <h3 className="mb-4 text-sm font-bold text-gray-900">Evolución de seguidores</h3>
        <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full">
          {/* Grid lines */}
          {[0, 1, 2, 3].map((i) => (
            <line
              key={i}
              x1={20}
              y1={20 + i * ((chartHeight - 40) / 3)}
              x2={chartWidth - 10}
              y2={20 + i * ((chartHeight - 40) / 3)}
              stroke="#f3f4f6"
              strokeWidth={1}
            />
          ))}
          {linePlatforms.map((platform) => {
            const points = sortedDates.map((date, i) => {
              const x = 30 + (i / (sortedDates.length - 1 || 1)) * (chartWidth - 50);
              const y =
                chartHeight -
                20 -
                ((dateFollowers[date][platform] || 0) / maxFollowers) * (chartHeight - 40);
              return `${x},${y}`;
            });
            if (points.length < 2) return null;
            return (
              <motion.polyline
                key={platform}
                fill="none"
                stroke={COLORS[platform] || "#9ca3af"}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                points={points.join(" ")}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1, delay: 0.3 }}
              />
            );
          })}
          {/* Legend */}
          <g transform={`translate(20, 8)`}>
            {linePlatforms.map((platform, i) => (
              <g key={platform} transform={`translate(${i * 60}, 0)`}>
                <circle cx={0} cy={0} r={3} fill={COLORS[platform] || "#9ca3af"} />
                <text x={8} y={3} fontSize="8" fill="#6b7280">{platform.slice(0, 4)}</text>
              </g>
            ))}
          </g>
        </svg>
      </motion.div>

      {/* Pie Chart */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className="rounded-2xl border border-gray-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl"
      >
        <h3 className="mb-4 text-sm font-bold text-gray-900">Engagement por plataforma</h3>
        <div className="flex flex-col items-center">
          <svg width={140} height={140} viewBox="0 0 140 140">
            {pieData.map((d, i) => {
              const size = 140;
              const stroke = 20;
              const r = (size - stroke) / 2;
              const c = 2 * Math.PI * r;
              const seg = (d.value / pieTotal) * c;
              let offset = 0;
              for (let j = 0; j < i; j++) {
                offset += (pieData[j].value / pieTotal) * c;
              }
              return (
                <motion.circle
                  key={d.platform}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke={COLORS[d.platform] || "#9ca3af"}
                  strokeWidth={stroke}
                  strokeDasharray={`${seg} ${c - seg}`}
                  strokeDashoffset={-offset}
                  strokeLinecap="round"
                  initial={{ strokeDasharray: `0 ${c}` }}
                  animate={{ strokeDasharray: `${seg} ${c - seg}` }}
                  transition={{ duration: 0.8, delay: i * 0.1, ease: "easeOut" }}
                />
              );
            })}
          </svg>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {pieData.map((d) => (
              <div key={d.platform} className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full" style={{ background: COLORS[d.platform] }} />
                <span className="text-[10px] text-gray-600">{d.platform}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
