import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

import { z } from "zod";

import { updateInteractionResponse } from "@/db/queries/interaction";

const updateInteractionSchema = z.object({
  interactionId: z.string().min(1, "Interaction ID is required"),
  response: z.string().min(1, "Response cannot be empty"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { interactionId, response } = updateInteractionSchema.parse(body);

    // Update interaction with the generated response
    const interaction = await updateInteractionResponse(
      interactionId,
      response,
    );

    // Revalidate cache for the specific chat
    revalidateTag(`chat-${interaction.chat.id}`);
    revalidatePath(`/chats/${interaction.chat.id}`);

    return NextResponse.json({
      success: true,
      interaction,
    });
  } catch (error) {
    console.error("Error updating interaction:", error);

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
        error: "Failed to update interaction",
      },
      { status: 500 },
    );
  }
}
