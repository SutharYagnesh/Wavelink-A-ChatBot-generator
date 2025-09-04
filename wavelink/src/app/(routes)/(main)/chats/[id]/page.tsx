import { Suspense } from "react";

// cacheTag cannot be used here; tags are applied inside data functions
import { notFound } from "next/navigation";

import {
  ChatConversations,
  ChatConversationsSkelecton,
} from "@/features/chats/chat-converstions";
import { PromptBar } from "@/features/chats/prompt-bar";
import { ensureChatExists, getChatById } from "@/features/dashboard/data";

export default async function ChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const chat = await ensureChatExists(id);

  if (!chat || !chat.id) {
    notFound();
  }

  return (
    <div className="flex h-[calc(100vh-7rem)] justify-center">
      <div className="flex w-full max-w-3xl flex-col gap-4">
        <Suspense fallback={<ChatConversationsSkelecton />}>
          <ChatConversationsWithData chatId={id} />
        </Suspense>
        <div>
          <PromptBar chatId={id} />
        </div>
      </div>
    </div>
  );
}

async function ChatConversationsWithData({ chatId }: { chatId: string }) {
  const chat = await getChatById(chatId);

  if (!chat) {
    return <div>Chat not found</div>;
  }

  return <ChatConversations chatId={chatId} interactions={chat.interactions} />;
}
