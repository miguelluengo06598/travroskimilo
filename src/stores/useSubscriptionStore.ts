"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  Subscription,
  SubscriptionFormData,
  StatusHistoryEntry,
  SubscriptionStatus,
  SubscriptionCycle,
} from "@/lib/types";

interface SubscriptionState {
  subscriptions: Subscription[];
  history: StatusHistoryEntry[];
  budget: number;
  modalOpen: boolean;
  modalMode: "create" | "edit";
  selectedId: string | null;

  // Actions
  setBudget: (budget: number) => void;
  openCreateModal: () => void;
  openEditModal: (id: string) => void;
  closeModal: () => void;

  createSubscription: (data: SubscriptionFormData) => Subscription;
  updateSubscription: (id: string, data: Partial<SubscriptionFormData>) => void;
  deleteSubscription: (id: string) => void;

  getMonthlyTotal: () => number;
  getAvailable: () => number;
  getPercentageUsed: () => number;
  getByStatus: (status: SubscriptionStatus) => Subscription[];
  getDistribution: () => { status: SubscriptionStatus; value: number; count: number }[];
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

function toMonthlyCost(cost: number, cycle: SubscriptionCycle): number {
  switch (cycle) {
    case "quarterly":
      return cost / 3;
    case "annual":
      return cost / 12;
    default:
      return cost;
  }
}

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set, get) => ({
      subscriptions: [],
      history: [],
      budget: 200,
      modalOpen: false,
      modalMode: "create",
      selectedId: null,

      setBudget: (budget) => set({ budget: Math.max(0, budget) }),

      openCreateModal: () =>
        set({ modalOpen: true, modalMode: "create", selectedId: null }),

      openEditModal: (id) =>
        set({ modalOpen: true, modalMode: "edit", selectedId: id }),

      closeModal: () =>
        set({ modalOpen: false, selectedId: null }),

      createSubscription: (data) => {
        const sub: Subscription = {
          ...data,
          id: generateId(),
          createdAt: now(),
          updatedAt: now(),
        };
        set((state) => ({
          subscriptions: [sub, ...state.subscriptions],
          history: [
            {
              id: generateId(),
              subscriptionId: sub.id,
              from: "inactive",
              to: sub.status,
              changedAt: now(),
            },
            ...state.history,
          ],
        }));
        return sub;
      },

      updateSubscription: (id, data) => {
        const prev = get().subscriptions.find((s) => s.id === id);
        if (!prev) return;

        const newHistory: StatusHistoryEntry[] = [];
        if (data.status && data.status !== prev.status) {
          newHistory.push({
            id: generateId(),
            subscriptionId: id,
            from: prev.status,
            to: data.status,
            changedAt: now(),
          });
        }

        set((state) => ({
          subscriptions: state.subscriptions.map((s) =>
            s.id === id ? { ...s, ...data, updatedAt: now() } : s
          ),
          history: [...newHistory, ...state.history],
        }));
      },

      deleteSubscription: (id) => {
        set((state) => ({
          subscriptions: state.subscriptions.filter((s) => s.id !== id),
        }));
      },

      getMonthlyTotal: () => {
        return get().subscriptions
          .filter((s) => s.status === "active")
          .reduce((sum, s) => {
            if (s.cycle === "quarterly") return sum + s.cost / 3;
            if (s.cycle === "annual") return sum + s.cost / 12;
            return sum + s.cost;
          }, 0);
      },

      getAvailable: () => {
        const total = get().getMonthlyTotal();
        return Math.max(0, get().budget - total);
      },

      getPercentageUsed: () => {
        const total = get().getMonthlyTotal();
        if (get().budget <= 0) return 0;
        return Math.min(100, (total / get().budget) * 100);
      },

      getByStatus: (status) =>
        get().subscriptions.filter((s) => s.status === status),

      getDistribution: () => {
        const statuses: SubscriptionStatus[] = ["active", "paused", "inactive"];
        return statuses.map((status) => {
          const subs = get().subscriptions.filter((s) => s.status === status);
          const value = subs.reduce((sum, s) => {
            if (s.cycle === "quarterly") return sum + s.cost / 3;
            if (s.cycle === "annual") return sum + s.cost / 12;
            return sum + s.cost;
          }, 0);
          return { status, value, count: subs.length };
        });
      },
    }),
    {
      name: "virtual-ia-subscriptions",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        subscriptions: state.subscriptions,
        history: state.history,
        budget: state.budget,
      }),
    }
  )
);
