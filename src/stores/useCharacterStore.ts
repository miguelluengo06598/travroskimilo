"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { Character, CharacterFormData } from "@/lib/types";

interface CharacterState {
  characters: Character[];
  searchQuery: string;
  filterTag: string | null;
  isLoading: boolean;
  selectedCharacter: Character | null;
  modalOpen: boolean;
  modalMode: "create" | "edit";

  // Actions
  setSearchQuery: (q: string) => void;
  setFilterTag: (tag: string | null) => void;
  openCreateModal: () => void;
  openEditModal: (character: Character) => void;
  closeModal: () => void;

  createCharacter: (data: CharacterFormData) => Character;
  updateCharacter: (id: string, data: Partial<CharacterFormData>) => void;
  deleteCharacter: (id: string) => void;

  getFilteredCharacters: () => Character[];
  getAllTags: () => string[];
}

function generateId() {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

function now() {
  return new Date().toISOString();
}

export const useCharacterStore = create<CharacterState>()(
  persist(
    (set, get) => ({
      characters: [],
      searchQuery: "",
      filterTag: null,
      isLoading: false,
      selectedCharacter: null,
      modalOpen: false,
      modalMode: "create",

      setSearchQuery: (q) => set({ searchQuery: q }),
      setFilterTag: (tag) => set({ filterTag: tag }),

      openCreateModal: () =>
        set({ selectedCharacter: null, modalOpen: true, modalMode: "create" }),

      openEditModal: (character) =>
        set({ selectedCharacter: character, modalOpen: true, modalMode: "edit" }),

      closeModal: () =>
        set({ modalOpen: false, selectedCharacter: null }),

      createCharacter: (data) => {
        const newCharacter: Character = {
          ...data,
          id: generateId(),
          createdAt: now(),
          updatedAt: now(),
        };
        set((state) => ({
          characters: [newCharacter, ...state.characters],
        }));
        return newCharacter;
      },

      updateCharacter: (id, data) => {
        set((state) => ({
          characters: state.characters.map((c) =>
            c.id === id ? { ...c, ...data, updatedAt: now() } : c
          ),
        }));
      },

      deleteCharacter: (id) => {
        set((state) => ({
          characters: state.characters.filter((c) => c.id !== id),
        }));
      },

      getFilteredCharacters: () => {
        const { characters, searchQuery, filterTag } = get();
        const q = searchQuery.toLowerCase().trim();
        return characters.filter((c) => {
          const matchesSearch =
            !q ||
            c.nombre.toLowerCase().includes(q) ||
            c.apodo.toLowerCase().includes(q) ||
            c.arquetipo.toLowerCase().includes(q) ||
            c.ocupacion.toLowerCase().includes(q) ||
            c.tags.some((t) => t.toLowerCase().includes(q));
          const matchesTag = !filterTag || c.tags.includes(filterTag);
          return matchesSearch && matchesTag;
        });
      },

      getAllTags: () => {
        const tags = new Set<string>();
        get().characters.forEach((c) => c.tags.forEach((t) => tags.add(t)));
        return Array.from(tags).sort();
      },
    }),
    {
      name: "virtual-ia-characters",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ characters: state.characters }),
    }
  )
);
