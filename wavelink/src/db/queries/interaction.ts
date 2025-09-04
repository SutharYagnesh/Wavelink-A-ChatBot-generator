"use server";

import { unstable_cacheTag as cacheTag } from "next/cache";

import db from "../client";

export async function getInteractionsByChatId(chatId: string) {
  const interactions = await db.interaction.findMany({
    where: {
      chatId,
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  cacheTag(`interactions-${chatId}`);
  return interactions;
}

export async function createInteraction(query: string, chatId: string) {
  const interaction = await db.interaction.create({
    data: {
      query,
      response: "", // Empty response initially
      chatId,
    },
  });

  return interaction;
}

export async function updateInteractionResponse(
  interactionId: string,
  response: string,
) {
  const interaction = await db.interaction.update({
    where: {
      id: interactionId,
    },
    data: {
      response,
    },
    include: {
      chat: {
        select: {
          id: true,
        },
      },
    },
  });

  return interaction;
}
