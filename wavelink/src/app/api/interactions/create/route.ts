import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

import { z } from "zod";

import { auth } from "@/auth/config";
import {
  createInteraction,
  updateInteractionResponse,
} from "@/db/queries/interaction";
import { env } from "@/env/server";
import {
  CreateInteractionRequest,
  CreateInteractionResponse,
} from "@/types/backend";

const createInteractionSchema = z.object({
  query: z.string().min(1, "Query cannot be empty"),
  chatId: z.string().min(1, "Chat ID is required"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { query, chatId } = createInteractionSchema.parse(body);

    const user = await auth.api.getSession({ headers: req.headers });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorized",
        },
        { status: 401 },
      );
    }

    // Create interaction with empty response initially
    const interaction = await createInteraction(query, chatId);

    // Immediately revalidate so UI shows the new interaction quickly
    revalidateTag(`chat-${chatId}`);
    revalidatePath(`/chats/${chatId}`);

    // No need to resolve bot URL now; backend no longer requires it

    // Kick off backend call in the background with a timeout; do not await
    (async () => {
      const controller = new AbortController();
      const timeoutMs = 30000;
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const res = await fetch(`${env.BACKEND_URL}/chat`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: user.user.id,
            question: query,
            chatId,
          } as CreateInteractionRequest),
          signal: controller.signal,
        });

        if (!res.ok) {
          let errorText = "";
          try {
            errorText = await res.text();
          } catch {
            // ignore
          }
          throw new Error(
            `Backend chat failed with ${res.status}${errorText ? `: ${errorText}` : ""}`,
          );
        }

        const response: CreateInteractionResponse = await res.json();
        const finalizedAnswer = (response?.answer ?? "").trim();

        await updateInteractionResponse(
          interaction.id,
          finalizedAnswer.length > 0
            ? finalizedAnswer
            : "FAILED_TO_GENERATE_RESPONSE",
        );
      } catch (e) {
        console.error("Background chat generation error:", e);
        try {
          await updateInteractionResponse(
            interaction.id,
            "FAILED_TO_GENERATE_RESPONSE",
          );
        } catch (updateErr) {
          console.error("Failed to mark interaction as failed:", updateErr);
        }
      } finally {
        clearTimeout(timeoutId);
        // Revalidate to show the response or error state
        revalidateTag(`chat-${chatId}`);
        revalidatePath(`/chats/${chatId}`);
      }
    })();

    // Respond immediately so UI can display the user's message and a thinking state
    return NextResponse.json({ success: true, interaction });
  } catch (error) {
    console.error("Error creating interaction:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid input",
          details: error.issues,
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: "Failed to create interaction",
      },
      { status: 500 },
    );
  }
}
