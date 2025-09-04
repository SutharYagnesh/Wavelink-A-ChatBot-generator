"use server";

import { revalidateTag } from "next/cache";

import { getUser } from "@/auth/utils";
import db from "@/db";

export async function deleteChat(chatId: string) {
  const user = await getUser();
  if (!user) {
    throw new Error("User not found");
  }

  // Verify the chat belongs to the user by checking through the bot relationship
  const chat = await db.chat.findUnique({
    where: { id: chatId },
    include: {
      bot: {
        select: { userId: true },
      },
    },
  });

  if (!chat || chat.bot.userId !== user.id) {
    throw new Error("Chat not found or access denied");
  }

  // Delete the chat (interactions will be cascade deleted due to the schema)
  await db.chat.delete({ where: { id: chatId } });

  revalidateTag("chats");
  revalidateTag("bots-with-chats");

  return { id: chatId } as const;
}
