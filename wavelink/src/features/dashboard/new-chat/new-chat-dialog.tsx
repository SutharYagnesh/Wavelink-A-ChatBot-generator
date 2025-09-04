"use client";

import { useDashboardStore } from "../store";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DialogDescription } from "@/components/ui/dialog";

import { NewChatForm } from "./new-chat-form";

export function NewChatDialog() {
  const {
    isNewChatDialogOpen,
    openNewChatDialog,
    closeNewChatDialog,
    selectedBot,
  } = useDashboardStore();

  return (
    <Dialog
      open={isNewChatDialogOpen}
      onOpenChange={
        isNewChatDialogOpen ? closeNewChatDialog : openNewChatDialog
      }
    >
      <form>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Create New Chat</DialogTitle>
            {selectedBot && (
              <DialogDescription>
                Selected bot: {selectedBot.name}
              </DialogDescription>
            )}
          </DialogHeader>
          <NewChatForm />
        </DialogContent>
      </form>
    </Dialog>
  );
}
