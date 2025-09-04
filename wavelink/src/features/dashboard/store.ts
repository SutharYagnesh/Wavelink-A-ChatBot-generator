import { create } from "zustand";

import { Bot } from "@/db/generated/client";

type State = {
  isNewBotDialogOpen: boolean;
  isNewChatDialogOpen: boolean;
  isEditBotDialogOpen: boolean;
  selectedBot: Bot | null;
};

type Action = {
  setIsNewBotDialogOpen: (isOpen: boolean) => void;
  closeNewBotDialog: () => void;
  openNewBotDialog: () => void;
  setIsNewChatDialogOpen: (isOpen: boolean) => void;
  closeNewChatDialog: () => void;
  openNewChatDialog: () => void;
  setIsEditBotDialogOpen: (isOpen: boolean) => void;
  closeEditBotDialog: () => void;
  openEditBotDialog: () => void;
  setSelectedBot: (bot: Bot) => void;
};

export const useDashboardStore = create<State & Action>((set) => ({
  isNewBotDialogOpen: false,
  isNewChatDialogOpen: false,
  isEditBotDialogOpen: false,
  selectedBot: null,
  setIsNewBotDialogOpen: (isOpen) => set({ isNewBotDialogOpen: isOpen }),
  closeNewBotDialog: () => set({ isNewBotDialogOpen: false }),
  openNewBotDialog: () => set({ isNewBotDialogOpen: true }),
  setIsNewChatDialogOpen: (isOpen) => set({ isNewChatDialogOpen: isOpen }),
  closeNewChatDialog: () => set({ isNewChatDialogOpen: false }),
  openNewChatDialog: () => set({ isNewChatDialogOpen: true }),
  setIsEditBotDialogOpen: (isOpen) => set({ isEditBotDialogOpen: isOpen }),
  closeEditBotDialog: () => set({ isEditBotDialogOpen: false }),
  openEditBotDialog: () => set({ isEditBotDialogOpen: true }),
  setSelectedBot: (bot) => set({ selectedBot: bot }),
}));
