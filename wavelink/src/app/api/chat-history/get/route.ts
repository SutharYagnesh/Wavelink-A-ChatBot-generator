import { NextResponse } from "next/server";

import db from "@/db";
import { getInteractionsByChatId } from "@/db/queries/interaction";
import { getUserById } from "@/db/queries/user";

type Data = {
  chatId: string;
  userId: string;
};

export async function POST(req: Request) {
  try {
    const { chatId, userId }: Data = await req.json();

    await getUserById(userId).then((user) => {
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
    });

    const chat = await db.chat
      .findUnique({
        where: {
          id: chatId,
        },
        include: {
          bot: {
            select: {
              userId: true,
              url: true,
            },
          },
        },
      })
      .then((res) => {
        if (!res) {
          throw new Error("Chat Not Found");
        } else {
          if (res.bot.userId !== userId) {
            throw new Error("Forbidden");
          } else {
            return res;
          }
        }
      });

    const interactions = await db.interaction.findMany({
      where: {
        chatId,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    const expectedRes = interactions.map((interaction) => [
      interaction.query,
      interaction.response,
    ]);

    return NextResponse.json({
      success: true,
      interactions: expectedRes,
      botUrl: chat.bot.url,
    });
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
