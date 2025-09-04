import { unstable_noStore as noStore } from "next/cache";
import { NextResponse } from "next/server";

import { auth } from "@/auth/config";
import db from "@/db";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    noStore();

    const { id: chatId } = await params;
    const session = await auth.api.getSession({
      headers: _req.headers,
    });
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    const chat = await db.chat.findUnique({
      where: { id: chatId },
      include: { bot: { select: { userId: true } } },
    });
    if (!chat) {
      return NextResponse.json(
        { success: false, error: "Chat not found" },
        { status: 404 },
      );
    }
    if (chat.bot.userId !== session.user.id) {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 },
      );
    }

    const interactions = await db.interaction.findMany({
      where: { chatId },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(
      { success: true, interactions },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("GET /api/chats/[id]/interactions error:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
