"use cache";

import { unstable_cacheTag as cacheTag } from "next/cache";

import { getUser } from "@/auth/utils";
import db from "@/db";

export async function getBotsStats(userId: string) {
  const bots = await db.bot.findMany({
    select: {
      id: true,
      status: true,
    },
    where: {
      userId,
    },
  });

  cacheTag("bots", "bots-stats");
  return bots;
}

export async function getBots() {
  const bots = await db.bot.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  cacheTag("bots");
  return bots;
}

export async function getUserBotsWithChats(userId: string) {
  const response = await db.bot.findMany({
    include: {
      chats: true,
    },
    where: {
      userId,
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  cacheTag("bots", "bots-with-chats");
  return response;
}
