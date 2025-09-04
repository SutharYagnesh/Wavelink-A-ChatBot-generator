"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useChatStore } from "./store";
import type { Interaction } from "@/db/generated/client";

type HookResult = {
  interactions: Interaction[];
  isLoading: boolean;
  refresh: () => void;
};

export function useChatInteractions(
  chatId: string,
  initial: Interaction[],
): HookResult {
  const [list, setList] = useState<Interaction[]>(() => initial);
  const [isLoading, setIsLoading] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  // Use refs to avoid reactive dependencies in polling
  const pendingRef = useRef<any[]>([]);
  const removeResolvedRef = useRef<
    ((chatId: string, ids: string[]) => void) | null
  >(null);

  // Subscribe to store changes manually
  useEffect(() => {
    const unsubscribe = useChatStore.subscribe((state) => {
      const newPending = state.pending[chatId] ?? [];
      pendingRef.current = newPending;
      removeResolvedRef.current = state.removeResolved;
      // Trigger re-render when pending count changes
      setPendingCount(newPending.length);
    });

    // Initialize refs
    const state = useChatStore.getState();
    const initialPending = state.pending[chatId] ?? [];
    pendingRef.current = initialPending;
    removeResolvedRef.current = state.removeResolved;
    setPendingCount(initialPending.length);

    return unsubscribe;
  }, [chatId]);

  const controllerRef = useRef<AbortController | null>(null);
  const pollTimeoutRef = useRef<number | null>(null);

  const fetchOnce = useCallback(async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    try {
      const res = await fetch(`/api/chats/${chatId}/interactions`, {
        method: "GET",
        headers: { "Cache-Control": "no-store" },
        signal: controller.signal,
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        success: boolean;
        interactions: Array<
          Omit<Interaction, "createdAt" | "updatedAt"> & {
            createdAt: string | Date;
            updatedAt: string | Date;
          }
        >;
      };
      if (!data?.success || !Array.isArray(data.interactions)) return;
      const normalized: Interaction[] = data.interactions.map((i) => ({
        ...i,
        createdAt: new Date(i.createdAt),
        updatedAt: new Date(i.updatedAt),
      })) as unknown as Interaction[];
      setList((prev) => mergeById(prev, normalized));
    } catch {
      // ignore
    }
  }, [chatId]);

  const schedulePoll = useCallback(
    (ms: number) => {
      if (pollTimeoutRef.current) window.clearTimeout(pollTimeoutRef.current);
      pollTimeoutRef.current = window.setTimeout(async () => {
        await fetchOnce();
        // Re-check conditions after fetch using refs
        const hasPending = pendingRef.current.length > 0;
        schedulePoll(hasPending ? 250 : 1500);
      }, ms);
    },
    [fetchOnce],
  );

  const refresh = useCallback(() => {
    setIsLoading(true);
    fetchOnce().finally(() => setIsLoading(false));
  }, [fetchOnce]);

  // Start polling once on mount, then let it self-regulate
  useEffect(() => {
    schedulePoll(200);
    return () => {
      if (pollTimeoutRef.current) window.clearTimeout(pollTimeoutRef.current);
    };
  }, [schedulePoll]);

  // Clear pending when server list includes those ids
  useEffect(() => {
    const pending = pendingRef.current;
    if (!pending || pending.length === 0) return;

    const resolvedIds: string[] = [];
    for (let i = 0; i < pending.length; i += 1) {
      const p = pending[i];
      if (list.some((s) => s.id === p.id)) resolvedIds.push(p.id);
    }

    if (resolvedIds.length > 0 && removeResolvedRef.current) {
      removeResolvedRef.current(chatId, resolvedIds);
    }
  }, [list, chatId]);

  const interactions = useMemo(() => {
    const pending = pendingRef.current;
    if (!pending || pending.length === 0) return list;

    const merged = [...list];
    const idSet = new Set(merged.map((i) => i.id));
    for (const p of pending) {
      if (!idSet.has(p.id)) {
        merged.push({
          id: p.id,
          chatId,
          createdAt: new Date(),
          updatedAt: new Date(),
          query: p.query,
          response: p.response ?? "",
        } as Interaction);
      }
    }
    return merged;
  }, [list, chatId, pendingCount]);

  return { interactions, isLoading, refresh };
}

function mergeById(prev: Interaction[], next: Interaction[]): Interaction[] {
  if (prev.length === 0) return next;
  const map = new Map<string, Interaction>();
  for (const item of prev) map.set(item.id, item);
  for (const item of next) map.set(item.id, item);
  return Array.from(map.values()).sort(
    (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
  );
}
