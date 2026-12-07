"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Loader2, MapPin, Search } from "lucide-react";

import { CATEGORY_ICONS } from "@/components/public/category-icons";
import { cn } from "@/lib/utils";
import { AREA_META, AREAS, CATEGORIES, CATEGORY_META, VENUE_WORDS } from "@/lib/taxonomy";

const categories = CATEGORIES.filter((value) => value !== "OTHER");
const areas = AREAS.filter((value) => value !== "OTHER");

/** One pill search bar: type a vendor kind (with suggestions), pick an area, search. */
export function HeroSearch() {
  const router = useRouter();
  const [pending, start] = useTransition();
  // Keeps the button spinning until the results page is ready.
  const visit = (path: string) => start(() => router.push(path));
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const areaBox = useRef<HTMLDivElement>(null);
  const [areaOpen, setAreaOpen] = useState(false);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories.filter((value) => {
      if (!q) return true;
      const meta = CATEGORY_META[value];
      return meta.label.toLowerCase().includes(q) || meta.hi.includes(query.trim()) || meta.slug.includes(q) || (value === "MARRIAGE_HALL" && `${VENUE_WORDS} marriage home banquet lawn farm house`.includes(q));
    });
  }, [query]);

  function go(categoryValue?: (typeof categories)[number]) {
    const c = categoryValue ?? (matches.length === 1 || (query.trim() && matches[0]) ? matches[0] : undefined);
    const a = areas.find((value) => value === area);
    if (c && a) visit(`/${AREA_META[a].slug}/${CATEGORY_META[c].slug}`);
    else if (c) visit(`/${CATEGORY_META[c].slug}`);
    else if (a) visit(`/area/${AREA_META[a].slug}`);
    else setOpen(true);
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        go();
      }}
      className="relative mx-auto flex w-full flex-col gap-2 rounded-2xl border bg-[#fafafa] p-2 text-left text-ink sm:flex-row sm:items-center"
    >
      <div ref={box} className="relative flex-1">
        <label className="flex items-center gap-3 px-4 py-2.5">
          <Search className="size-5 shrink-0 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            placeholder="क्या चाहिए? टेंट, हलवाई, डीजे..."
            aria-label="वेंडर खोजें"
            autoComplete="off"
            className="w-full bg-transparent text-base text-ink outline-none placeholder:text-[#6b7280]"
          />
        </label>
        {open && matches.length > 0 && (
          <ul className="absolute top-full left-0 z-50 mt-3 max-h-72 w-full overflow-auto rounded-lg border bg-white p-1.5 text-left text-ink shadow-lg">
            {matches.map((value) => {
              const Icon = CATEGORY_ICONS[value];
              return (
                <li key={value}>
                  <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => go(value)} className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left hover:bg-accent">
                    <span className="flex size-8 items-center justify-center rounded-full bg-accent text-ink">
                      <Icon className="size-4" />
                    </span>
                    <span className="text-sm font-medium text-ink">{CATEGORY_META[value].hi}</span>
                    <span className="text-xs text-[#6b7280]">{CATEGORY_META[value].label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="hidden h-8 w-px bg-border sm:block" />

      <div ref={areaBox} className="relative sm:w-56">
        <button
          type="button"
          onClick={() => setAreaOpen((v) => !v)}
          onBlur={() => setTimeout(() => setAreaOpen(false), 150)}
          aria-haspopup="listbox"
          aria-expanded={areaOpen}
          aria-label="इलाका"
          className="flex w-full items-center gap-2 px-4 py-2.5 text-left"
        >
          <MapPin className="size-5 shrink-0 text-[#6b7280]" />
          <span className={cn("flex-1 truncate text-base", area ? "text-ink" : "text-[#6b7280]")}>{area ? AREA_META[area as (typeof areas)[number]].hi : "सब इलाके"}</span>
          <ChevronDown className={cn("size-4 shrink-0 text-[#6b7280] transition-transform", areaOpen && "rotate-180")} />
        </button>
        {areaOpen && (
          <ul role="listbox" className="absolute top-full right-0 left-0 z-50 mt-3 overflow-auto rounded-lg border bg-white p-1.5 text-left text-ink shadow-lg">
            {[{ value: "", label: "सब इलाके" }, ...areas.map((value) => ({ value, label: AREA_META[value].hi }))].map((option) => (
              <li key={option.value} role="option" aria-selected={area === option.value}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setArea(option.value);
                    setAreaOpen(false);
                  }}
                  className={cn("flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm font-medium text-ink hover:bg-accent", area === option.value && "bg-accent text-primary")}
                >
                  {option.label}
                  {area === option.value && <Check className="size-4" />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button type="submit" disabled={pending} aria-busy={pending} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-8 text-base font-semibold text-primary-foreground transition-colors hover:bg-[#4f24c9] sm:h-11">
        {pending && <Loader2 className="size-4 animate-spin" />} खोजें
      </button>
    </form>
  );
}
