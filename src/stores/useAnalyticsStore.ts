"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  VideoMetrics,
  VideoMetricsFormData,
  AnalyticsPlatform,
  PlatformMetrics,
  GlobalMetrics,
  DEFAULT_ANALYTICS_FORM,
} from "@/lib/types";

interface AnalyticsState {
  videos: VideoMetrics[];
  modalOpen: boolean;
  modalMode: "create" | "edit";
  selectedId: string | null;

  openCreateModal: () => void;
  openEditModal: (id: string) => void;
  closeModal: () => void;

  addVideo: (data: VideoMetricsFormData) => VideoMetrics;
  updateVideo: (id: string, data: Partial<VideoMetricsFormData>) => void;
  deleteVideo: (id: string) => void;
  getVideo: (id: string) => VideoMetrics | undefined;
  getVideosByPlatform: (platform: AnalyticsPlatform) => VideoMetrics[];
  getMetricsByPlatform: (platform: AnalyticsPlatform) => PlatformMetrics;
  getAllMetrics: () => GlobalMetrics;
  getVideosByDateRange: (startDate: string, endDate: string) => VideoMetrics[];
  searchVideos: (query: string) => VideoMetrics[];
  exportToCSV: () => string;
}

function generateId() {
  return (
    Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15)
  );
}

function now() {
  return new Date().toISOString();
}

function calcEngagement(v: VideoMetrics): number {
  if (v.views <= 0) return 0;
  return Number((((v.likes + v.comments + v.shares) / v.views) * 100).toFixed(2));
}

export const useAnalyticsStore = create<AnalyticsState>()(
  persist(
    (set, get) => ({
      videos: [],
      modalOpen: false,
      modalMode: "create",
      selectedId: null,

      openCreateModal: () =>
        set({ modalOpen: true, modalMode: "create", selectedId: null }),

      openEditModal: (id) => set({ modalOpen: true, modalMode: "edit", selectedId: id }),

      closeModal: () => set({ modalOpen: false, selectedId: null }),

      addVideo: (data) => {
        const video: VideoMetrics = {
          ...data,
          id: generateId(),
          engagementRate: calcEngagement({ ...data, id: "", createdAt: "" } as VideoMetrics),
          createdAt: now(),
        };
        set((state) => ({ videos: [video, ...state.videos] }));
        return video;
      },

      updateVideo: (id, data) => {
        set((state) => ({
          videos: state.videos.map((v) => {
            if (v.id !== id) return v;
            const updated = { ...v, ...data };
            updated.engagementRate = calcEngagement(updated);
            return updated;
          }),
        }));
      },

      deleteVideo: (id) => {
        set((state) => ({ videos: state.videos.filter((v) => v.id !== id) }));
      },

      getVideo: (id) => get().videos.find((v) => v.id === id),

      getVideosByPlatform: (platform) =>
        get().videos.filter((v) => v.platform === platform),

      getMetricsByPlatform: (platform) => {
        const videos = get().getVideosByPlatform(platform);
        const totalVideos = videos.length;
        const totalViews = videos.reduce((s, v) => s + v.views, 0);
        const totalLikes = videos.reduce((s, v) => s + v.likes, 0);
        const avgEngagement =
          totalVideos > 0
            ? Number(
                (
                  videos.reduce((s, v) => s + (v.engagementRate || 0), 0) / totalVideos
                ).toFixed(2)
              )
            : 0;
        const currentFollowers =
          videos.length > 0
            ? Math.max(...videos.map((v) => v.followers))
            : 0;
        const topVideo = videos.length > 0
          ? videos.reduce((max, v) => (v.views > max.views ? v : max), videos[0])
          : null;

        return {
          platform,
          totalVideos,
          totalViews,
          totalLikes,
          avgEngagement,
          currentFollowers,
          topVideo,
        };
      },

      getAllMetrics: () => {
        const { videos } = get();
        const totalViews = videos.reduce((s, v) => s + v.views, 0);
        const totalVideos = videos.length;
        const avgEngagementRate =
          totalVideos > 0
            ? Number(
                (
                  videos.reduce((s, v) => s + (v.engagementRate || 0), 0) / totalVideos
                ).toFixed(2)
              )
            : 0;
        const mostViewedVideo =
          totalVideos > 0
            ? videos.reduce((max, v) => (v.views > max.views ? v : max), videos[0])
            : null;

        // Top platform by followers (max followers across all entries)
        const platformMaxFollowers: Record<string, number> = {};
        videos.forEach((v) => {
          platformMaxFollowers[v.platform] = Math.max(
            platformMaxFollowers[v.platform] || 0,
            v.followers
          );
        });
        let topPlatform: AnalyticsPlatform | "" = "";
        let maxFollowers = 0;
        Object.entries(platformMaxFollowers).forEach(([p, f]) => {
          if (f > maxFollowers) {
            maxFollowers = f;
            topPlatform = p as AnalyticsPlatform;
          }
        });

        return {
          totalViews,
          totalFollowers: maxFollowers,
          avgEngagementRate,
          mostViewedVideo,
          topPlatform,
          totalVideos,
        };
      },

      getVideosByDateRange: (startDate, endDate) => {
        return get().videos.filter((v) => v.date >= startDate && v.date <= endDate);
      },

      searchVideos: (query) => {
        const q = query.toLowerCase().trim();
        if (!q) return get().videos;
        return get().videos.filter(
          (v) =>
            v.title.toLowerCase().includes(q) ||
            v.platform.toLowerCase().includes(q)
        );
      },

      exportToCSV: () => {
        const { videos } = get();
        const headers = [
          "Plataforma",
          "Título",
          "Vistas",
          "Likes",
          "Comentarios",
          "Compartidos",
          "Engagement %",
          "Seguidores",
          "Fecha",
          "Notas",
        ];
        const rows = videos.map((v) => [
          v.platform,
          `"${v.title.replace(/"/g, '""')}"`,
          v.views,
          v.likes,
          v.comments,
          v.shares,
          v.engagementRate ?? 0,
          v.followers,
          v.date,
          `"${(v.notes || "").replace(/"/g, '""')}"`,
        ]);
        return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      },
    }),
    {
      name: "virtual-ia-analytics",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ videos: state.videos }),
    }
  )
);
