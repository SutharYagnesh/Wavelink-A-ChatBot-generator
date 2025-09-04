"use client";

import { useEffect, useRef } from "react";

import { Skeleton } from "@/components/ui/skeleton";

import { BotMessage } from "./bot-message";
import { type ClientInteraction } from "./store";
import { useChatInteractions } from "./use-chat-interactions";
import { UserMessage } from "./user-message";
import type { Interaction } from "@/db/generated/client";

const EMPTY_PENDING: ClientInteraction[] = [];

interface Props {
  chatId: string;
  interactions: Interaction[];
}

export const ChatConversations = ({ chatId, interactions }: Props) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const { interactions: combinedInteractions } = useChatInteractions(
    chatId,
    interactions,
  );

  const scrollToBottom = () => {
    if (scrollContainerRef.current) {
      const element = scrollContainerRef.current;
      element.scrollTo({
        top: element.scrollHeight,
        behavior: "smooth",
      });
    }
  };

  // Clearing of pending is handled inside useChatInteractions

  // Scroll to bottom when interactions change (new messages or responses)
  useEffect(() => {
    // Multiple timeouts to handle different rendering phases
    const timeouts = [
      setTimeout(scrollToBottom, 50), // Quick scroll for immediate content
      setTimeout(scrollToBottom, 200), // Medium delay for dynamic content
      setTimeout(scrollToBottom, 500), // Longer delay for any async content
    ];

    return () => {
      timeouts.forEach((timeout) => clearTimeout(timeout));
    };
  }, [combinedInteractions]);

  // Scroll to bottom on initial mount
  useEffect(() => {
    // Ensure content is fully rendered before scrolling
    const timeouts = [
      setTimeout(scrollToBottom, 100),
      setTimeout(scrollToBottom, 300),
      setTimeout(scrollToBottom, 600),
    ];

    return () => {
      timeouts.forEach((timeout) => clearTimeout(timeout));
    };
  }, []);

  return (
    <div
      ref={scrollContainerRef}
      className="flex flex-1 flex-col gap-12 overflow-y-auto scroll-smooth px-4"
      style={{
        scrollbarWidth: "thin",
        scrollbarColor: "var(--sidebar) transparent",
      }}
    >
      {combinedInteractions.map((interaction) => (
        <Conversation key={interaction.id} interaction={interaction} />
      ))}
      {/* Add some bottom padding to ensure last message is fully visible */}
      <div className="h-4" />
    </div>
  );
};

function Conversation({ interaction }: { interaction: Interaction }) {
  return (
    <div key={interaction.id} className="flex flex-col gap-4">
      <UserMessage message={interaction.query} />
      <BotMessage message={interaction.response} />
    </div>
  );
}

export function ChatConversationsSkelecton() {
  return (
    <div className="flex flex-1 flex-col gap-12 overflow-y-auto px-4">
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-2/3 max-w-md self-end rounded-4xl" />
        <div className="space-y-1">
          <Skeleton className="h-4 w-4/5 max-w-md self-start" />
          <Skeleton className="h-4 w-3/5 max-w-md self-start" />
          <Skeleton className="h-4 w-1/2 max-w-md self-start" />
        </div>
        <Skeleton className="h-10 w-1/2 max-w-md self-end rounded-4xl" />
        <div className="space-y-1">
          <Skeleton className="h-4 w-4/5 max-w-md self-start" />
          <Skeleton className="h-4 w-3/5 max-w-md self-start" />
          <Skeleton className="h-4 w-1/2 max-w-md self-start" />
        </div>
      </div>
    </div>
  );
}
