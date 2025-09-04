"use server";

import { revalidateTag } from "next/cache";

import { NewChatValidator } from "./new-chat-validator";
import db from "@/db";

export async function createChat(data: NewChatValidator & { botId: string }) {
  const response = await db.chat.create({
    data: {
      name: data.name,
      botId: data.botId,
    },
    select: {
      id: true,
    },
  });

  revalidateTag("chats");
  revalidateTag("bots-with-chats");
  return response;
}
