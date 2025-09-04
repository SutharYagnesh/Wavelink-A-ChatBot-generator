import { getUserBotsWithChats } from "../data";

import { Skeleton } from "@/components/ui/skeleton";

import { ManageBotsTable } from "./manage-bots-table";
import { getUser } from "@/auth/utils";

export const ManageBots = async () => {
  const user = await getUser();

  if (!user) {
    return null;
  }

  const bots = await getUserBotsWithChats(user.id);

  return (
    <section className="space-y-4">
      <h3 className="text-xl">Manage Bots</h3>
      <ManageBotsTable bots={bots} />
    </section>
  );
};

export const ManageBotsSkeleton = () => {
  return (
    <section className="space-y-4">
      <h3 className="text-xl">Manage Bots</h3>
      <Skeleton className="h-60 w-full" />
    </section>
  );
};
