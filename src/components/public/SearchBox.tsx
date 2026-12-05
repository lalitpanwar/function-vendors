"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AREA_META, AREAS, CATEGORIES, CATEGORY_META } from "@/lib/taxonomy";

const selectClass =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-base focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

/** Category + area picker. Goes to the most specific page that exists for the choice. */
export function SearchBox() {
  const router = useRouter();
  const [category, setCategory] = useState("");
  const [area, setArea] = useState("");

  function go(event: React.FormEvent) {
    event.preventDefault();
    const c = CATEGORIES.find((value) => value === category);
    const a = AREAS.find((value) => value === area);
    if (c && a) router.push(`/${AREA_META[a].slug}/${CATEGORY_META[c].slug}`);
    else if (c) router.push(`/${CATEGORY_META[c].slug}`);
    else if (a) router.push(`/area/${AREA_META[a].slug}`);
  }

  return (
    <form onSubmit={go} className="grid gap-2 rounded-2xl border bg-background p-3 shadow-sm sm:grid-cols-[1fr_1fr_auto]">
      <select aria-label="कैटेगरी" value={category} onChange={(e) => setCategory(e.target.value)} className={selectClass}>
        <option value="">क्या चाहिए? (सब)</option>
        {CATEGORIES.filter((value) => value !== "OTHER").map((value) => (
          <option key={value} value={value}>
            {CATEGORY_META[value].hi}
          </option>
        ))}
      </select>
      <select aria-label="इलाका" value={area} onChange={(e) => setArea(e.target.value)} className={selectClass}>
        <option value="">कौन सा इलाका? (सब)</option>
        {AREAS.filter((value) => value !== "OTHER").map((value) => (
          <option key={value} value={value}>
            {AREA_META[value].hi}
          </option>
        ))}
      </select>
      <Button type="submit" size="lg" className="h-11 gap-2" disabled={!category && !area}>
        <Search className="size-4" />
        खोजें
      </Button>
    </form>
  );
}
