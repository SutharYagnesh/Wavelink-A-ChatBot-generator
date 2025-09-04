"use client";

import { Pencil, RotateCcw } from "lucide-react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import { DeleteBotButton } from "./delete-bot-button";
import { Bot } from "@/db/generated/client";
import { useDashboardStore } from "@/features/dashboard/store";

export function ManageBotRowActions({ bot }: { bot: Bot }) {
  const { setSelectedBot, openEditBotDialog } = useDashboardStore();

  return (
    <div className="flex items-center justify-end gap-2">
      {bot.status === "FAILED" ? (
        <Button
          variant="ghost"
          size="icon"
          aria-label="Retry"
          onClick={() => toast.info("This functionality is coming soon")}
        >
          <RotateCcw />
        </Button>
      ) : (
        <Button
          variant="ghost"
          size="icon"
          aria-label="Edit"
          onClick={() => {
            setSelectedBot(bot);
            openEditBotDialog();
          }}
        >
          <Pencil />
        </Button>
      )}
      <DeleteBotButton botId={bot.id} />
    </div>
  );
}
