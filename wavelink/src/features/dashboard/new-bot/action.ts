"use server";

import { revalidateTag } from "next/cache";

import { NewBotValidator } from "./new-bot-validator";
import { getUser } from "@/auth/utils";
import db from "@/db";
import { env } from "@/env/server";
import { CreateBotRequest, CreateBotResponse } from "@/types";

export async function createBot(data: NewBotValidator) {
  try {
    const user = await getUser();

    if (!user) {
      throw new Error("User not found");
    }

    const response = await db.bot.create({
      data: {
        name: data.name,
        url: data.url,
        userId: user.id,
      },
      select: {
        id: true,
      },
    });

    // TODO: Uncomment this when the backend is ready
    await fetch(`${env.BACKEND_URL}/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId: user.id,
        botId: response.id,
        url: data.url,
      } as CreateBotRequest),
    }).then(async (res) => {
      const data: CreateBotResponse = await res.json();

      if (data.botId === response.id) {
        return;
      } else throw new Error("Failed to create bot on backend");
    });

    revalidateTag("bots");
    revalidateTag("bots-with-chats");

    return response;
  } catch (error) {
    console.error(error);
    throw new Error("Failed to create bot");
  }
}
