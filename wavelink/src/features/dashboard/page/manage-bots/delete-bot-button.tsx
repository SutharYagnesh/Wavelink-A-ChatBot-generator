"use client";

import { Trash2 } from "lucide-react";
import { useTransition } from "react";

import { toast } from "sonner";

import { useConfirmationStore } from "@/components/confirmation-dialog";
import { Button } from "@/components/ui/button";

import { deleteBot } from "./action";

export function DeleteBotButton({ botId }: { botId: string }) {
  const { openConfirmation, closeConfirmation } = useConfirmationStore();
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Delete"
      disabled={isPending}
      onClick={() => {
        openConfirmation({
          title: "Delete Bot",
          description:
            "Are you sure you want to delete this bot? This action cannot be undone.",
          cancelLabel: "Cancel",
          actionLabel: "Delete",
          onAction: () => {
            startTransition(async () => {
              try {
                const res = await deleteBot(botId);
                if (res.id) {
                  toast.success("Bot deleted");
                  closeConfirmation();
                }
              } catch (e) {
                console.error(e);
                toast.error("Failed to delete bot");
              }
            });
          },
          onCancel: () => {
            closeConfirmation();
          },
        });
      }}
    >
      <Trash2 />
    </Button>
  );
}
