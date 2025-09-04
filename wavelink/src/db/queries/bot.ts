"use server";

import { revalidatePath, revalidateTag } from "next/cache";

import { BotStatus } from "../generated/client";

import db from "@/db";

export async function getBotById(botId: string) {
  const bot = await db.bot.findUnique({
    where: {
      id: botId,
    },
  });

  return bot;
}

export async function updateBotStatus(botId: string, status: BotStatus) {
  const bot = await db.bot.update({
    where: {
      id: botId,
    },
    data: {
      status,
    },
    select: {
      id: true,
    },
  });

  revalidateTag("bots");
  return bot;
}
