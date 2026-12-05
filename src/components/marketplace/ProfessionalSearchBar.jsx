"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MapPin, Search, Wrench } from "lucide-react";

import { brandButton } from "@/components/marketplace/brand-button";
import { Button } from "@/components/ui/button";
import { SearchableSelect } from "@/components/marketplace/SearchableSelect";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

const ALL = "all";

/**
 * ProfessionalSearchBar
 *
 * Profession + city filters, synced to `?profession=&city=` query params so
 * results are server-rendered per the URL and links stay shareable. Both
 * fields are type-to-filter comboboxes (SearchableSelect) rather than plain
 * dropdowns — scrolling a long city list is worse than typing a few letters.
 *
 * Default layout (homepage hero) stacks the fields on phones. `compact`
 * (atop /professionals) keeps service + city + an icon-only button on one
 * row even on phones, so results start higher up the screen.
 */
export function ProfessionalSearchBar({ professions, cities, initialProfessionId, initialCityId, compact = false }) {
  const router = useRouter();
  const [professionId, setProfessionId] = useState(initialProfessionId || ALL);
  const [cityId, setCityId] = useState(initialCityId || ALL);

  // Example entries from the live lists, so the hint always matches real data.
  const serviceHints = professions.slice(0, 5).map((p) => p.name);
  const cityHints = cities.slice(0, 5).map((c) => c.name);

  function handleSubmit(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (professionId !== ALL) params.set("profession", professionId);
    if (cityId !== ALL) params.set("city", cityId);
    const query = params.toString();
    router.push(query ? `${ROUTES.marketplace.professionals}?${query}` : ROUTES.marketplace.professionals);
  }

  const labelClass = cn(
    "px-1 text-[11px] font-bold tracking-wider text-muted-foreground uppercase",
    compact && "hidden sm:block",
  );

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "grid rounded-xl border bg-card shadow-lg shadow-black/10",
        compact
          ? "grid-cols-[1fr_1fr_auto] items-center gap-1 p-1.5 sm:gap-2 sm:p-2"
          : "gap-2 p-2 sm:grid-cols-[1fr_1fr_auto] sm:items-center",
      )}
    >
      <div className={cn("min-w-0 space-y-1 rounded-2xl", compact ? "px-0.5 sm:px-2" : "px-2 pt-1.5 sm:pt-0")}>
        <span className={labelClass}>What do you need?</span>
        <SearchableSelect
          options={professions}
          value={professionId}
          onChange={setProfessionId}
          placeholder={compact ? "Service" : "Any service"}
          anyLabel="Any service"
          hints={serviceHints}
          icon={Wrench}
        />
      </div>

      <div
        className={cn(
          "min-w-0 space-y-1 rounded-2xl",
          compact ? "border-l pl-1.5 sm:pl-4" : "px-2 sm:border-l sm:pl-4",
        )}
      >
        <span className={labelClass}>Where?</span>
        <SearchableSelect
          options={cities}
          value={cityId}
          onChange={setCityId}
          placeholder={compact ? "City" : "Any city"}
          anyLabel="Any city"
          hints={cityHints}
          icon={MapPin}
        />
      </div>

      <Button
        type="submit"
        aria-label="Search"
        className={brandButton({
          size: "lg",
          // Radius = box radius (18px) minus its padding (8px), so the button's
          // corners run parallel to the box; on wider screens it fills the
          // box's inner height instead of floating in the middle.
          className: compact
            ? "size-11 px-0 sm:h-11 sm:w-auto sm:px-7"
            : "w-full sm:h-12 sm:w-auto sm:px-8",
        })}
      >
        <Search />
        <span className={compact ? "hidden sm:inline" : undefined}>Search</span>
      </Button>
    </form>
  );
}
