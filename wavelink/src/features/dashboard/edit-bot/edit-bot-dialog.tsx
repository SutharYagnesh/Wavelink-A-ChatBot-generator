"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DialogDescription } from "@/components/ui/dialog";

import { EditBotForm } from "./edit-bot-form";
import { useDashboardStore } from "@/features/dashboard/store";

export function EditBotDialog() {
  const { isEditBotDialogOpen, openEditBotDialog, closeEditBotDialog } =
    useDashboardStore();

  return (
    <Dialog
      open={isEditBotDialogOpen}
      onOpenChange={
        isEditBotDialogOpen ? closeEditBotDialog : openEditBotDialog
      }
    >
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Bot</DialogTitle>
          <DialogDescription>Update your bot name.</DialogDescription>
        </DialogHeader>
        <EditBotForm />
      </DialogContent>
    </Dialog>
  );
}
