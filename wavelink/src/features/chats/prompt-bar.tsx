"use client";

import { ArrowUp, Square } from "lucide-react";
import { useState, useRef, useEffect } from "react";

import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import { useChatStore } from "./store";

interface PromptBarProps {
  chatId: string;
}

export function PromptBar({ chatId }: PromptBarProps) {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const timeoutsRef = useRef<number[]>([]);
  const router = useRouter();
  const addPending = useChatStore((s) => s.addPending);

  // Auto-resize textarea
  useEffect(() => {
    if (!textareaRef.current) return;

    textareaRef.current.style.height = "auto";
    textareaRef.current.style.height = `${Math.min(
      textareaRef.current.scrollHeight,
      120,
    )}px`;
  }, [input]);

  // Cleanup any scheduled timers on unmount
  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach((id) => clearTimeout(id));
      timeoutsRef.current = [];
    };
  }, []);

  const handleSubmit = async () => {
    if (!input.trim() || isLoading) return;

    const queryText = input.trim();
    setIsLoading(true);
    setInput("");

    try {
      // Create interaction with empty response
      const response = await fetch("/api/interactions/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: queryText,
          chatId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create interaction");
      }

      const data = await response.json();

      if (data.success) {
        // Add to pending list for immediate optimistic rendering
        addPending(chatId, {
          id: data.interaction.id,
          query: data.interaction.query,
          response: data.interaction?.response ?? "",
        });

        // Refresh a few times over ~1s to pick up the background response
        // while avoiding races with tag revalidation
        const schedule = (ms: number) =>
          timeoutsRef.current.push(
            window.setTimeout(() => router.refresh(), ms),
          );
        schedule(80);
        schedule(300);
        schedule(900);

        // Schedule a fallback in case the server-side generation never fills in
        // the response within a reasonable time
        const fallbackTimeout = window.setTimeout(async () => {
          try {
            await fetch("/api/interactions/mark-failed-if-pending", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                interactionId: data.interaction.id,
              }),
            });
            router.refresh();
          } catch (e) {
            console.error("Failed to mark interaction as failed:", e);
          }
        }, 30000); // 30s fallback window
        timeoutsRef.current.push(fallbackTimeout);
      }
    } catch (error) {
      console.error("Error creating interaction:", error);
      setInput(queryText); // Restore input on error

      // Optionally show a toast or alert to the user
      // For now, we just log and restore the input
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="relative w-full">
      <div className="border-input bg-background flex items-end gap-2 rounded-2xl border p-3 shadow-sm transition-shadow focus-within:shadow-md">
        <Textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask me anything..."
          disabled={isLoading}
          className={cn(
            "max-h-[120px] min-h-[40px] flex-1 resize-none border-none bg-transparent px-0 py-2 text-sm shadow-none outline-none focus-visible:ring-0 focus-visible:ring-offset-0",
            "placeholder:text-muted-foreground",
          )}
          rows={1}
        />
        <Button
          onClick={handleSubmit}
          disabled={!input.trim() || isLoading}
          size="icon"
          className="h-9 w-9 shrink-0 rounded-full transition-all hover:scale-105"
          aria-label={isLoading ? "Stop generation" : "Send message"}
        >
          {isLoading ? (
            <Square className="h-4 w-4 fill-current" />
          ) : (
            <ArrowUp className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  );
}
