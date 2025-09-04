"use client";

import { Filter as FilterIcon, Search as SearchIcon } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { RefreshDataButton } from "./refresh-data-button";
import { ManageBotRowActions } from "./row-actions";
import type { Bot, Chat, BotStatus } from "@/db/generated/client";

type BotWithChats = Bot & { chats: Chat[] };

const STATUS_LABEL: Record<BotStatus, string> = {
  GENERATED: "Generated",
  PENDING: "Pending",
  FAILED: "Failed",
};

export function ManageBotsTable({ bots }: { bots: BotWithChats[] }) {
  const [query, setQuery] = useState("");
  const [selectedStatuses, setSelectedStatuses] = useState<Set<BotStatus>>(
    () => new Set(),
  );

  const deferredQuery = useDeferredValue(query);

  const filteredBots = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    const hasFilters = selectedStatuses.size > 0;

    return bots.filter((bot) => {
      if (hasFilters && !selectedStatuses.has(bot.status as BotStatus)) {
        return false;
      }

      if (q.length === 0) return true;
      const haystack = `${bot.name} ${bot.url}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [bots, deferredQuery, selectedStatuses]);

  const toggleStatus = (status: BotStatus) => {
    setSelectedStatuses((prev) => {
      const next = new Set(prev);
      if (next.has(status)) next.delete(status);
      else next.add(status);
      return next;
    });
  };

  const clearFilters = () => setSelectedStatuses(new Set());

  const formatDateTime = (value: Date | string) =>
    new Date(value).toLocaleString(undefined, {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="relative">
          <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            placeholder="Search bots by name or URL..."
            className="w-64 pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <RefreshDataButton />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <FilterIcon className="size-4" />
                Filters
                {selectedStatuses.size > 0 && (
                  <span className="bg-muted text-muted-foreground ml-2 rounded px-2 py-0.5 text-xs">
                    {selectedStatuses.size}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuLabel>Status</DropdownMenuLabel>
              <DropdownMenuCheckboxItem
                checked={selectedStatuses.has("GENERATED")}
                onCheckedChange={() => toggleStatus("GENERATED")}
              >
                Generated
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={selectedStatuses.has("PENDING")}
                onCheckedChange={() => toggleStatus("PENDING")}
              >
                Pending
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={selectedStatuses.has("FAILED")}
                onCheckedChange={() => toggleStatus("FAILED")}
              >
                Failed
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <Button
                variant="ghost"
                className="w-full justify-start"
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border">
        <Table className="text-left">
          <TableHeader className="bg-muted border-b">
            <TableRow>
              <TableHead className="text-muted-foreground w-2/6 px-4 py-3">
                Name
              </TableHead>
              <TableHead className="text-muted-foreground px-4 py-3">
                Status
              </TableHead>
              <TableHead className="text-muted-foreground px-4 py-3">
                Chats
              </TableHead>
              <TableHead className="text-muted-foreground px-4 py-3">
                Last Updated
              </TableHead>
              <TableHead className="text-muted-foreground px-4 py-3 text-right">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y">
            {filteredBots.map((bot) => {
              const statusColor =
                bot.status === "GENERATED"
                  ? "bg-emerald-600 dark:bg-emerald-500"
                  : bot.status === "PENDING"
                    ? "bg-blue-600 dark:bg-blue-500 animate-pulse"
                    : "bg-destructive";

              return (
                <TableRow key={bot.id} className="hover:bg-muted/50">
                  <TableCell className="px-4 py-3">
                    <p className="font-medium">{bot.name}</p>
                    <p className="text-muted-foreground text-xs">{bot.url}</p>
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Badge variant="outline" className="gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${statusColor}`} />
                      {STATUS_LABEL[bot.status as BotStatus]}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    {bot.chats?.length ?? 0}
                  </TableCell>
                  <TableCell className="text-muted-foreground px-4 py-3">
                    {formatDateTime(bot.updatedAt)}
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <ManageBotRowActions bot={bot} />
                  </TableCell>
                </TableRow>
              );
            })}
            {filteredBots.length === 0 && (
              <TableRow>
                <TableCell
                  className="text-muted-foreground px-4 py-6 text-center text-sm"
                  colSpan={5}
                >
                  No bots match your search
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
