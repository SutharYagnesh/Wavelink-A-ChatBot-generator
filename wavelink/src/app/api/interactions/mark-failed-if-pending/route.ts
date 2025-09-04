import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

import { z } from "zod";

import { auth } from "@/auth/config";
import db from "@/db";
import { updateInteractionResponse } from "@/db/queries/interaction";

const schema = z.object({
  interactionId: z.string().min(1, "Interaction ID is required"),
});

export async function POST(req: Request) {
  try {
    const user = await auth.api.getSession({ headers: req.headers });
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    const body = await req.json();
    const { interactionId } = schema.parse(body);

    const interaction = await db.interaction.findUnique({
      where: { id: interactionId },
      select: {
        id: true,
        response: true,
        chat: {
          select: {
            id: true,
            bot: {
              select: { userId: true },
            },
          },
        },
      },
    });

    if (!interaction) {
      return NextResponse.json(
        { success: false, error: "Interaction not found" },
        { status: 404 },
      );
    }

    if (interaction.chat.bot.userId !== user.user.id) {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 },
      );
    }

    if (interaction.response && interaction.response.trim().length > 0) {
      return NextResponse.json({ success: true, updated: false });
    }

    const updated = await updateInteractionResponse(
      interaction.id,
      "FAILED_TO_GENERATE_RESPONSE",
    );

    // Revalidate the chat so the UI reflects the failed state promptly
    revalidateTag(`chat-${updated.chat.id}`);
    revalidatePath(`/chats/${updated.chat.id}`);

    return NextResponse.json({ success: true, updated: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Invalid input", details: error.issues },
        { status: 400 },
      );
    }

    console.error("Error marking interaction failed:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
