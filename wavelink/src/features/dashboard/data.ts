"use cache";

import {
  unstable_noStore as noStore,
  unstable_cacheTag as cacheTag,
} from "next/cache";

import db from "@/db";

export async function getChatById(id: string) {
  // Ensure we never serve stale chat after a mutation; tag-based revalidation will still cache per request
  noStore();
  cacheTag(`chat-${id}`);
  const chat = await db.chat.findUnique({
    where: {
      id,
    },
    include: {
      interactions: {
        orderBy: {
          createdAt: "asc",
        },
      },
    },
  });

  cacheTag(`chat-${id}`);
  return chat;
}

export async function ensureChatExists(id: string) {
  noStore();
  cacheTag(`chat-${id}`);
  const chat = await db.chat.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
    },
  });

  return chat;
}
