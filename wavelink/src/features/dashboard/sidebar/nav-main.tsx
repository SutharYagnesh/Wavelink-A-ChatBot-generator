"use client";

import { PlusIcon } from "lucide-react";

import Link from "next/link";

import { useDashboardStore } from "../store";

import { Button } from "@/components/ui/button";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar";

import { BotsNav } from "./bots-nav";
import { Bot, Chat } from "@/db/generated/client";

export function NavMain({ bots }: { bots: (Bot & { chats: Chat[] })[] }) {
  const { openNewBotDialog } = useDashboardStore();

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarMenu className="gap-2">
          <SidebarMenuItem className="flex items-center gap-2">
            <Button
              variant={"default"}
              className="w-full"
              onClick={openNewBotDialog}
            >
              <span className="-ml-1">Create New Bot</span>
              <PlusIcon />
            </Button>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Button variant={"outline"} className="w-full" asChild>
              <Link href="/dashboard">
                <span className="-ml-1">Manage Bots</span>
              </Link>
            </Button>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarSeparator className="mx-0 mt-4 mb-2" />
        <SidebarMenu>
          <BotsNav bots={bots} />
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
