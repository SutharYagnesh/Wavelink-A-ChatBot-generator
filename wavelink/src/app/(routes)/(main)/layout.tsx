import { ConfirmationDialog } from "@/components/confirmation-dialog";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

import { EditBotDialog } from "@/features/dashboard/edit-bot";
import { NewBotDialog } from "@/features/dashboard/new-bot";
import { NewChatDialog } from "@/features/dashboard/new-chat";
import { AppSidebar } from "@/features/dashboard/sidebar/app-sidebar";
import { SiteHeader } from "@/features/dashboard/sidebar/site-header";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="mx-auto flex h-full w-full max-w-6xl flex-col gap-4 px-4 py-4 md:gap-6 md:px-6 md:py-6">
              {children}
            </div>
          </div>
        </div>
      </SidebarInset>
      <NewBotDialog />
      <NewChatDialog />
      <EditBotDialog />
      <ConfirmationDialog />
    </SidebarProvider>
  );
}
