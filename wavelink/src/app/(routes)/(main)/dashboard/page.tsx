import { Suspense } from "react";

import {
  ManageBots,
  ManageBotsSkeleton,
} from "@/features/dashboard/page/manage-bots";
import { Stats } from "@/features/dashboard/page/stats";
import { StatsSkeleton } from "@/features/dashboard/page/stats";
import {
  WelcomeHeadline,
  WelcomeHeadlineSkeleton,
} from "@/features/dashboard/page/welcome-headline";

export default function DashboardPage() {
  return (
    <div className="space-y-12">
      <Suspense fallback={<WelcomeHeadlineSkeleton />}>
        <WelcomeHeadline />
      </Suspense>
      <Suspense fallback={<StatsSkeleton />}>
        <Stats />
      </Suspense>
      <Suspense fallback={<ManageBotsSkeleton />}>
        <ManageBots />
      </Suspense>
    </div>
  );
}
