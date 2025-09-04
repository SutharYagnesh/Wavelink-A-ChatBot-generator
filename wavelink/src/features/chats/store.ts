"use client";

import { create } from "zustand";

export type ClientInteraction = {
  id: string;
  query: string;
  response: string;
};

type ChatStore = {
  pending: Record<string, ClientInteraction[]>;
  addPending: (chatId: string, interaction: ClientInteraction) => void;
  removeResolved: (chatId: string, resolvedIds: string[]) => void;
  clearChat: (chatId: string) => void;
};

export const useChatStore = create<ChatStore>()((set, get) => ({
  pending: {},
  addPending: (chatId, interaction) =>
    set((state) => {
      const list = state.pending[chatId] ?? [];
      if (list.some((i) => i.id === interaction.id)) return state;
      return {
        pending: {
          ...state.pending,
          [chatId]: [...list, interaction],
        },
      };
    }),
  removeResolved: (chatId, resolvedIds) =>
    set((state) => {
      const list = state.pending[chatId] ?? [];
      if (list.length === 0) return state;
      const filtered = list.filter((i) => !resolvedIds.includes(i.id));
      if (filtered.length === list.length) return state;
      return {
        pending: {
          ...state.pending,
          [chatId]: filtered,
        },
      };
    }),
  clearChat: (chatId) =>
    set((state) => {
      if (!state.pending[chatId]) return state;
      const next = { ...state.pending };
      delete next[chatId];
      return { pending: next };
    }),
}));
