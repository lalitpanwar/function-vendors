"use client";

import { useCallback, useState } from "react";

const FADE_MS = 200;

/**
 * Smooth, optimistic removal for lists (gallery photos, team members,
 * catalog items…). The item fades out straight away and disappears
 * without waiting for the server; if the server says no, it comes back.
 *
 * Plain state (not useOptimistic) on purpose: the delay for the fade
 * happens outside a transition, which useOptimistic doesn't allow.
 *
 * @example
 *   const { isRemoved, isFading, fadeClass, remove } = useSmoothRemove();
 *   const visible = items.filter((i) => !isRemoved(i.id));
 *   remove(item.id, () => deleteAction(item.id), { onError: (r) => toast.error(r.message) });
 *   <li className={cn("…", fadeClass(item.id))}>
 */
export function useSmoothRemove() {
  const [fading, setFading] = useState(() => new Set());
  const [removed, setRemoved] = useState(() => new Set());

  const update = (setter, id, add) =>
    setter((prev) => {
      const next = new Set(prev);
      if (add) next.add(id);
      else next.delete(id);
      return next;
    });

  const remove = useCallback(async (id, run, { onSuccess, onError } = {}) => {
    update(setFading, id, true);
    await new Promise((resolve) => setTimeout(resolve, FADE_MS));
    update(setRemoved, id, true);

    let result;
    try {
      result = await run();
    } catch (error) {
      result = { success: false, message: error?.message || "Something went wrong." };
    }

    update(setFading, id, false);
    if (result?.success) {
      onSuccess?.(result);
    } else {
      // Put it back exactly where it was.
      update(setRemoved, id, false);
      onError?.(result);
    }
    return result;
  }, []);

  return {
    remove,
    isRemoved: (id) => removed.has(id),
    isFading: (id) => fading.has(id),
    /** Tailwind classes for the fade-out; add `transition-all duration-200` on the item. */
    fadeClass: (id) => (fading.has(id) ? "pointer-events-none scale-95 opacity-0" : ""),
  };
}
