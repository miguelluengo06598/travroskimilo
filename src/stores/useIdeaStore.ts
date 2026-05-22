"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { Idea, IdeaFormData, IdeaCategory, DEFAULT_IDEA_FORM } from "@/lib/types";

interface IdeaState {
  ideas: Idea[];
  modalOpen: boolean;
  modalMode: "create" | "edit";
  selectedId: string | null;
  searchQuery: string;
  filterCategory: IdeaCategory | "all";
  draft: IdeaFormData;

  // Actions
  setSearchQuery: (q: string) => void;
  setFilterCategory: (c: IdeaCategory | "all") => void;
  openCreateModal: () => void;
  openEditModal: (id: string) => void;
  closeModal: () => void;
  setDraft: (draft: IdeaFormData) => void;

  addIdea: (data: IdeaFormData) => Idea;
  updateIdea: (id: string, data: Partial<IdeaFormData>) => void;
  deleteIdea: (id: string) => void;
  duplicateIdea: (id: string) => void;
  getIdea: (id: string) => Idea | undefined;
  getFilteredIdeas: () => Idea[];
  getCountByCategory: (category: IdeaCategory) => number;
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

export const useIdeaStore = create<IdeaState>()(
  persist(
    (set, get) => ({
      ideas: [],
      modalOpen: false,
      modalMode: "create",
      selectedId: null,
      searchQuery: "",
      filterCategory: "all",
      draft: DEFAULT_IDEA_FORM,

      setSearchQuery: (q) => set({ searchQuery: q }),
      setFilterCategory: (c) => set({ filterCategory: c }),

      openCreateModal: () =>
        set({ modalOpen: true, modalMode: "create", selectedId: null, draft: DEFAULT_IDEA_FORM }),

      openEditModal: (id) => {
        const idea = get().ideas.find((i) => i.id === id);
        if (idea) {
          set({
            modalOpen: true,
            modalMode: "edit",
            selectedId: id,
            draft: {
              concept: idea.concept,
              category: idea.category,
              characters: idea.characters,
              hook: idea.hook,
              reference: idea.reference,
            },
          });
        }
      },

      closeModal: () =>
        set({ modalOpen: false, selectedId: null }),

      setDraft: (draft) => set({ draft }),

      addIdea: (data) => {
        const idea: Idea = {
          ...data,
          id: generateId(),
          createdAt: now(),
          updatedAt: now(),
        };
        set((state) => ({ ideas: [idea, ...state.ideas] }));
        return idea;
      },

      updateIdea: (id, data) => {
        set((state) => ({
          ideas: state.ideas.map((i) =>
            i.id === id ? { ...i, ...data, updatedAt: now() } : i
          ),
        }));
      },

      deleteIdea: (id) => {
        set((state) => ({
          ideas: state.ideas.filter((i) => i.id !== id),
        }));
      },

      duplicateIdea: (id) => {
        const original = get().ideas.find((i) => i.id === id);
        if (!original) return;
        const copy: Idea = {
          ...original,
          id: generateId(),
          concept: `${original.concept} (copia)`,
          createdAt: now(),
          updatedAt: now(),
        };
        set((state) => ({ ideas: [copy, ...state.ideas] }));
      },

      getIdea: (id) => get().ideas.find((i) => i.id === id),

      getFilteredIdeas: () => {
        const { ideas, searchQuery, filterCategory } = get();
        const q = searchQuery.toLowerCase().trim();
        return ideas.filter((i) => {
          const matchesSearch =
            !q ||
            i.concept.toLowerCase().includes(q) ||
            i.characters.toLowerCase().includes(q) ||
            i.hook.toLowerCase().includes(q);
          const matchesCategory = filterCategory === "all" || i.category === filterCategory;
          return matchesSearch && matchesCategory;
        });
      },

      getCountByCategory: (category) =>
        get().ideas.filter((i) => i.category === category).length,
    }),
    {
      name: "virtual-ia-ideas",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ ideas: state.ideas }),
    }
  )
);
