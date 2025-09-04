"use server";

import { revalidateTag } from "next/cache";

import { getUser } from "@/auth/utils";
import db from "@/db";

export async function refreshData() {
  revalidateTag("bots");
  revalidateTag("bots-with-chats");
  revalidateTag("bots-stats");
}

export async function deleteBot(botId: string) {
  const user = await getUser();
  if (!user) {
    throw new Error("User not found");
  }

  const bot = await db.bot.findUnique({
    where: { id: botId },
    select: {
      id: true,
      userId: true,
      chats: {
        select: { id: true },
      },
    },
  });

  if (!bot || bot.userId !== user.id) {
    throw new Error("Bot not found or access denied");
  }

  // Store chat IDs before deletion for cache invalidation
  const chatIds = bot.chats.map((chat) => chat.id);

  // Delete the bot (this will cascade delete all chats and interactions)
  await db.bot.delete({ where: { id: botId } });

  // Revalidate general cache tags
  revalidateTag("bots");
  revalidateTag("bots-with-chats");
  revalidateTag("chats");

  // Revalidate individual chat cache tags
  chatIds.forEach((chatId) => {
    revalidateTag(`chat-${chatId}`);
    revalidateTag(`interactions-${chatId}`);
  });

  return { id: botId } as const;
}
