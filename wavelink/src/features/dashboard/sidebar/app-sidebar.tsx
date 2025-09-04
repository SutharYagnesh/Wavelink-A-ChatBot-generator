import * as React from "react";

import Image from "next/image";
import Link from "next/link";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import { NavMain } from "./nav-main";
import { NavUser } from "./nav-user";
import { getUser } from "@/auth/utils";
import { getUserBotsWithChats } from "@/features/dashboard/page/data";

export async function AppSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const user = await getUser();

  if (!user) {
    return null;
  }

  const bots = await getUserBotsWithChats(user.id);

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <Link href="/" className="z-10 text-2xl font-bold tracking-tighter">
            <SidebarMenuItem className="hover:bg-accent black flex items-center gap-2 rounded-lg px-2.5 py-1.5">
              <Image
                width={250}
                height={250}
                src={"/wavelink-icon.png"}
                alt="WaveLink Logo"
                className="size-8"
              />
              WaveLink
            </SidebarMenuItem>
          </Link>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain bots={bots} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
