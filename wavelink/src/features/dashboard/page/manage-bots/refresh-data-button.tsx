"use client";

import { RefreshCwIcon } from "lucide-react";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";

import { refreshData } from "./action";

export const RefreshDataButton = () => {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      variant={"outline"}
      size={"sm"}
      onClick={async () => {
        startTransition(async () => {
          await refreshData();
        });
      }}
      disabled={isPending}
    >
      <RefreshCwIcon />
      Refresh
    </Button>
  );
};
