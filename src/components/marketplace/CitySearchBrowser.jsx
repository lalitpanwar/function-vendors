"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { ROUTES } from "@/lib/routes";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";

const cityTileClass =
  "rounded-full border bg-card px-3.5 py-1.5 text-sm text-brown transition-colors hover:border-foreground/25 hover:text-foreground";

/**
 * CitySearchBrowser
 *
 * The /cities index has 30+ states, each with a dozen-plus cities — flat and
 * always-expanded, reaching a state near the end of the alphabet (e.g. Uttar
 * Pradesh) meant scrolling past almost everything else first. Search filters
 * instantly (city or state name); with no query, states collapse into a
 * compact accordion so even browsing without typing stays short.
 */
export function CitySearchBrowser({ statesWithCities }) {
  const [query, setQuery] = useState("");
  const trimmed = query.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!trimmed) return null;

    const results = [];
    for (const { state, cities } of statesWithCities) {
      const stateMatches = state.name.toLowerCase().includes(trimmed);
      for (const city of cities) {
        if (stateMatches || city.name.toLowerCase().includes(trimmed)) {
          results.push({ city, state });
        }
      }
    }
    return results;
  }, [trimmed, statesWithCities]);

  return (
    <div className="space-y-6">
      <div className="relative max-w-xl rounded-2xl border bg-card p-1.5 shadow-sm">
        <Search className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search your city or state..."
          className="h-12 rounded-xl border-none pl-12 text-base shadow-none focus-visible:ring-2 focus-visible:ring-foreground/10"
        />
      </div>

      {searchResults ? (
        searchResults.length === 0 ? (
          <p className="text-sm text-muted-foreground">No city matches &quot;{query}&quot;.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {searchResults.map(({ city, state }) => (
              <Link key={city.id} href={ROUTES.marketplace.cityHub(city.slug)} className={cityTileClass} title={state.name}>
                {city.name}
              </Link>
            ))}
          </div>
        )
      ) : (
        <Accordion type="multiple" className="rounded-2xl border bg-card px-5">
          {statesWithCities.map(({ state, cities }) => (
            <AccordionItem key={state.id} value={state.id}>
              <AccordionTrigger className="text-sm font-semibold text-ink hover:no-underline">
                <span className="flex flex-1 items-center justify-between pr-2">
                  {state.name}
                  <span className="text-xs font-normal text-muted-foreground">{cities.length}</span>
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-wrap gap-2">
                  {cities.map((city) => (
                    <Link key={city.id} href={ROUTES.marketplace.cityHub(city.slug)} className={cityTileClass}>
                      {city.name}
                    </Link>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  );
}
