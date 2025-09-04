"use client";

import { useDashboardStore } from "../store";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DialogDescription } from "@/components/ui/dialog";

import { NewBotForm } from "./new-bot-form";

export function NewBotDialog() {
  const { isNewBotDialogOpen, openNewBotDialog, closeNewBotDialog } =
    useDashboardStore();

  return (
    <Dialog
      open={isNewBotDialogOpen}
      onOpenChange={isNewBotDialogOpen ? closeNewBotDialog : openNewBotDialog}
    >
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New Bot</DialogTitle>
          <DialogDescription>
            Create a new bot to start using WaveLink.
          </DialogDescription>
        </DialogHeader>
        <NewBotForm />
      </DialogContent>
    </Dialog>
  );
}
