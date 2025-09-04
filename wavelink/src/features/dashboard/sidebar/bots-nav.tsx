"use client";

import {
  ArrowLeftIcon,
  Clock2Icon,
  ClockIcon,
  HourglassIcon,
  PlusIcon,
  Trash2,
} from "lucide-react";
import { useTransition } from "react";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { useDashboardStore } from "../store";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

import { useConfirmationStore } from "@/components/confirmation-dialog";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import {
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from "@/components/ui/sidebar";

import { deleteChat } from "./action";
import { Bot, Chat } from "@/db/generated/client";

export const BotsNav = ({ bots }: { bots: (Bot & { chats: Chat[] })[] }) => {
  const { setSelectedBot, openNewChatDialog } = useDashboardStore();
  const { openConfirmation, closeConfirmation } = useConfirmationStore();
  const [isPending, startTransition] = useTransition();
  const pathname = usePathname();
  const router = useRouter();

  const userBots = bots.filter((bot) => bot.status !== "FAILED");

  const handleDeleteChat = (chatId: string, chatName: string) => {
    openConfirmation({
      title: "Delete Chat",
      description: `Are you sure you want to delete "${chatName}"? This action cannot be undone and will delete all conversations in this chat.`,
      cancelLabel: "Cancel",
      actionLabel: "Delete",
      onAction: () => {
        startTransition(async () => {
          try {
            const res = await deleteChat(chatId);
            if (res.id) {
              toast.success("Chat deleted");
              closeConfirmation();

              // Redirect to dashboard if user is currently on the deleted chat page
              if (pathname === `/chats/${chatId}`) {
                router.push("/dashboard");
              }
            }
          } catch (e) {
            console.error(e);
            toast.error("Failed to delete chat");
          }
        });
      },
      onCancel: () => {
        closeConfirmation();
      },
    });
  };

  return (
    <>
      {userBots.map((item) => (
        <Collapsible
          key={item.name}
          asChild
          className="group/collapsible"
          disabled={item.status === "PENDING"}
        >
          <SidebarMenuItem>
            <CollapsibleTrigger asChild>
              <SidebarMenuButton tooltip={item.name}>
                <span className="line-clamp-1 max-w-3/4">{item.name}</span>
                <div className="ml-auto flex items-center gap-1">
                  {item.status === "GENERATED" && (
                    <PlusIcon
                      className="invisible size-4 cursor-pointer opacity-0 transition-opacity delay-250 duration-200 group-hover/collapsible:visible group-hover/collapsible:opacity-100"
                      onClick={() => {
                        setSelectedBot(item);
                        openNewChatDialog();
                      }}
                    />
                  )}
                  {item.status === "PENDING" ? (
                    <ClockIcon className={cn("size-3.5")} />
                  ) : (
                    <ArrowLeftIcon
                      className={cn(
                        "size-4 rotate-180 transition-transform duration-200",
                        item.chats.length > 0 &&
                          "group-data-[state=open]/collapsible:rotate-[270deg]",
                      )}
                    />
                  )}
                </div>
              </SidebarMenuButton>
            </CollapsibleTrigger>
            <CollapsibleContent>
              {item.chats.length > 0 && (
                <SidebarMenuSub>
                  {item.chats?.map((chat) => (
                    <SidebarMenuSubItem key={chat.id}>
                      <SidebarMenuSubButton asChild>
                        <div className="group/chat flex w-full items-center">
                          <Link
                            href={`/chats/${chat.id}`}
                            className="line-clamp-1 flex-1"
                          >
                            <span>{chat.name}</span>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="invisible justify-end opacity-0 transition-opacity delay-100 duration-200 group-hover/chat:visible group-hover/chat:opacity-100"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleDeleteChat(chat.id, chat.name);
                            }}
                            disabled={isPending}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              )}
            </CollapsibleContent>
          </SidebarMenuItem>
        </Collapsible>
      ))}
    </>
  );
};
