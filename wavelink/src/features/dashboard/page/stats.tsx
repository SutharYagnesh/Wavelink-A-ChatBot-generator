import { Skeleton } from "@/components/ui/skeleton";

import { getBotsStats } from "./data";
import { getUser } from "@/auth/utils";

export const Stats = async () => {
  const user = await getUser();
  if (!user) {
    throw new Error("User not found");
  }
  const bots = await getBotsStats(user.id);

  const totalBots = bots.length;
  const generatedCount = bots.filter((b) => b.status === "GENERATED").length;
  const pendingCount = bots.filter((b) => b.status === "PENDING").length;
  const failedCount = bots.filter((b) => b.status === "FAILED").length;
  const successRate =
    totalBots === 0 ? 0 : Math.round((generatedCount / totalBots) * 100);

  return (
    <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
      <div className="bg-card rounded-lg border p-5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-muted-foreground text-sm">Total Bots</h3>
        </div>
        <p className="text-2xl">{totalBots}</p>
        <p className="text-muted-foreground text-xs">{`+${Math.max(0, generatedCount - failedCount)} this month`}</p>
      </div>

      <div className="bg-card rounded-lg border p-5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-muted-foreground text-sm">Generated</h3>
        </div>
        <p className="text-2xl">{generatedCount}</p>
        <p className="text-muted-foreground text-xs">
          {successRate}% success rate
        </p>
      </div>

      <div className="bg-card rounded-lg border p-5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-muted-foreground text-sm">Pending</h3>
        </div>
        <p className="text-2xl">{pendingCount}</p>
        <p className="text-muted-foreground text-xs">In generation queue</p>
      </div>

      <div className="bg-card rounded-lg border p-5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-muted-foreground text-sm">Failed</h3>
        </div>
        <p className="text-2xl">{failedCount}</p>
        <p className="text-muted-foreground text-xs">Needs review</p>
      </div>
    </section>
  );
};

export const StatsSkeleton = () => {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  );
};
