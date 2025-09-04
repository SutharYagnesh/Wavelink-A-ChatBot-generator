import { AlertCircle } from "lucide-react";

import { TextShimmer } from "@/components/text-shimmer";

interface BotMessageProps {
  message: string;
  isError?: boolean;
}

export const BotMessage = ({ message, isError }: BotMessageProps) => {
  // Show error state when explicitly marked as error or when message indicates failure
  if (isError || message === "FAILED_TO_GENERATE_RESPONSE") {
    return (
      <div className="flex items-start gap-3">
        <div className="bg-background flex h-8 w-8 shrink-0 items-center justify-center rounded-md border shadow select-none">
          <AlertCircle className="h-4 w-4 text-red-500" />
        </div>
        <div className="flex-1 space-y-2 overflow-hidden px-1">
          <div className="text-sm text-red-600 dark:text-red-400">
            Failed to generate response.
          </div>
        </div>
      </div>
    );
  }

  // Show thinking loader when message is empty (response being generated)
  if (!message || message.trim() === "") {
    return (
      <div className="flex items-start gap-3">
        <div className="bg-background flex h-8 w-8 shrink-0 items-center justify-center rounded-md border shadow select-none">
          <div className="h-4 w-4 rounded-full bg-gradient-to-r from-blue-500 to-purple-600" />
        </div>
        <div className="flex-1 space-y-2 overflow-hidden px-1">
          <TextShimmer
            className="text-muted-foreground text-sm !font-normal"
            duration={1.5}
          >
            Thinking...
          </TextShimmer>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <div className="bg-background flex h-8 w-8 shrink-0 items-center justify-center rounded-md border shadow select-none">
        <div className="h-4 w-4 rounded-full bg-gradient-to-r from-blue-500 to-purple-600" />
      </div>
      <div className="flex-1 space-y-2 overflow-hidden px-1">
        <div className="prose prose-sm dark:prose-invert max-w-none">
          {message}
        </div>
      </div>
    </div>
  );
};
