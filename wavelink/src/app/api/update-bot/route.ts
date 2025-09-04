import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import { BotStatus } from "@/db/generated/client";
import { getBotById, updateBotStatus } from "@/db/queries/bot";
import { getUserById } from "@/db/queries/user";

interface UpdateBotRequest {
  botId: string;
  userId: string;
  status: Exclude<BotStatus, "PENDING">;
}

export async function POST(req: Request) {
  try {
    const { userId, botId, status }: UpdateBotRequest = await req.json();

    const user = await getUserById(userId);

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "User Not Found",
        },
        {
          status: 401,
        },
      );
    }

    await getBotById(botId).then((bot) => {
      if (!bot || !bot.id) {
        return NextResponse.json(
          {
            success: false,
            message: "Bot Not Found",
          },
          {
            status: 404,
          },
        );
      }
    });

    await updateBotStatus(botId, status).then((res) => {
      if (!res || !res.id) {
        return NextResponse.json(
          {
            success: false,
            message: "Failed to update bot status",
          },
          { status: 400 },
        );
      }
    });

    revalidateTag("bots");
    revalidateTag("bots-with-chats");

    return NextResponse.json(
      {
        success: true,
        message: "Bot status updated successfully",
      },
      {
        status: 200,
      },
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      {
        success: false,
        message: "Internal Server Error",
      },
      {
        status: 500,
      },
    );
  }
}
