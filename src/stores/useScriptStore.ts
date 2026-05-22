"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  Script,
  ScriptFormData,
  ScriptVersion,
  ScriptStatus,
  Platform,
} from "@/lib/types";

interface ScriptState {
  scripts: Script[];
  selectedScriptId: string | null;
  isEditorOpen: boolean;
  editorMode: "create" | "edit";
  activeMobileTab: "editor" | "preview";
  isSaving: boolean;

  // Actions
  setActiveMobileTab: (tab: "editor" | "preview") => void;
  openCreateEditor: () => void;
  openEditEditor: (scriptId: string) => void;
  closeEditor: () => void;

  createScript: (data: ScriptFormData) => Script;
  updateScript: (id: string, data: Partial<ScriptFormData>) => void;
  deleteScript: (id: string) => void;
  duplicateScript: (id: string) => void;
  saveVersion: (id: string) => void;
  restoreVersion: (scriptId: string, versionId: string) => void;

  getScriptById: (id: string) => Script | undefined;
  getScriptsByStatus: (status: ScriptStatus) => Script[];
  getScriptsByPlatform: (platform: Platform) => Script[];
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

function createVersion(script: Script): ScriptVersion {
  return {
    id: generateId(),
    createdAt: now(),
    content: script.content,
    title: script.title,
  };
}

export const useScriptStore = create<ScriptState>()(
  persist(
    (set, get) => ({
      scripts: [],
      selectedScriptId: null,
      isEditorOpen: false,
      editorMode: "create",
      activeMobileTab: "editor",
      isSaving: false,

      setActiveMobileTab: (tab) => set({ activeMobileTab: tab }),

      openCreateEditor: () =>
        set({ isEditorOpen: true, editorMode: "create", selectedScriptId: null }),

      openEditEditor: (scriptId) =>
        set({ isEditorOpen: true, editorMode: "edit", selectedScriptId: scriptId }),

      closeEditor: () =>
        set({ isEditorOpen: false, selectedScriptId: null, activeMobileTab: "editor" }),

      createScript: (data) => {
        const newScript: Script = {
          ...data,
          id: generateId(),
          versions: [],
          createdAt: now(),
          updatedAt: now(),
        };
        set((state) => ({ scripts: [newScript, ...state.scripts] }));
        return newScript;
      },

      updateScript: (id, data) => {
        set((state) => ({
          scripts: state.scripts.map((s) =>
            s.id === id ? { ...s, ...data, updatedAt: now() } : s
          ),
        }));
      },

      deleteScript: (id) => {
        set((state) => ({
          scripts: state.scripts.filter((s) => s.id !== id),
        }));
      },

      duplicateScript: (id) => {
        const original = get().scripts.find((s) => s.id === id);
        if (!original) return;
        const copy: Script = {
          ...original,
          id: generateId(),
          title: `${original.title} (copia)`,
          status: "draft",
          versions: [],
          createdAt: now(),
          updatedAt: now(),
        };
        set((state) => ({ scripts: [copy, ...state.scripts] }));
      },

      saveVersion: (id) => {
        const script = get().scripts.find((s) => s.id === id);
        if (!script) return;
        const version = createVersion(script);
        set((state) => ({
          scripts: state.scripts.map((s) =>
            s.id === id
              ? {
                  ...s,
                  versions: [version, ...s.versions].slice(0, 3),
                  updatedAt: now(),
                }
              : s
          ),
        }));
      },

      restoreVersion: (scriptId, versionId) => {
        const script = get().scripts.find((s) => s.id === scriptId);
        if (!script) return;
        const version = script.versions.find((v) => v.id === versionId);
        if (!version) return;
        set((state) => ({
          scripts: state.scripts.map((s) =>
            s.id === scriptId
              ? {
                  ...s,
                  title: version.title,
                  content: version.content,
                  updatedAt: now(),
                }
              : s
          ),
        }));
      },

      getScriptById: (id) => get().scripts.find((s) => s.id === id),

      getScriptsByStatus: (status) =>
        get().scripts.filter((s) => s.status === status),

      getScriptsByPlatform: (platform) =>
        get().scripts.filter((s) => s.platform === platform),
    }),
    {
      name: "virtual-ia-scripts",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ scripts: state.scripts }),
    }
  )
);
