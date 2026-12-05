"use client";

import { useRouter } from "next/navigation";

import { clearVisits } from "@/lib/visitor-prefs";

/** "Clear" next to Recently viewed — forgets this visitor's history (cookie only). */
export function ClearHistoryButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        clearVisits();
        router.refresh();
      }}
      className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
    >
      Clear history
    </button>
  );
}
