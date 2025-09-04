"use server";

import { revalidateTag } from "next/cache";

import { EditBotValidator } from "./edit-bot-validator";
import { getUser } from "@/auth/utils";
import db from "@/db";

export async function updateBotName(data: EditBotValidator) {
  try {
    const user = await getUser();

    if (!user) {
      throw new Error("User not found");
    }

    if (!data.name.trim()) {
      throw new Error("Name cannot be empty");
    }

    const bot = await db.bot.findUnique({
      where: { id: data.botId },
      select: { id: true, userId: true },
    });

    if (!bot || bot.userId !== user.id) {
      throw new Error("Bot not found or access denied");
    }

    const response = await db.bot.update({
      where: { id: data.botId },
      data: { name: data.name.trim() },
      select: { id: true },
    });

    revalidateTag("bots");
    revalidateTag("bots-with-chats");

    return response;
  } catch (error) {
    console.error(error);
    throw new Error("Failed to update bot");
  }
}
