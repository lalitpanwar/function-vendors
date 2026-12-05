"use client";

import { useRouter } from "next/navigation";
import { MapPin, Wrench } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/**
 * ProfessionCitySwitcher
 *
 * "Choose a different profession / city" control for the SEO landing pages.
 * Unlike ProfessionalSearchBar (query-string based), selecting a value here
 * navigates straight to the real `/[professionSlug]/[citySlug]` URL — every
 * combination stays a distinct, crawlable page instead of a client-side filter.
 */
export function ProfessionCitySwitcher({ professions, cities, currentProfessionSlug, currentCitySlug }) {
  const router = useRouter();

  function handleProfessionChange(slug) {
    router.push(`/${slug}/${currentCitySlug}`);
  }

  function handleCityChange(slug) {
    router.push(`/${currentProfessionSlug}/${slug}`);
  }

  const triggerClass =
    "h-11 w-full rounded-xl border-0 bg-muted/60 px-3 font-semibold text-brown shadow-none *:data-[slot=select-value]:flex-1 *:data-[slot=select-value]:justify-start";

  return (
    <div className="grid max-w-2xl grid-cols-2 gap-1.5 rounded-2xl border bg-card p-1.5 sm:gap-2 sm:p-2">
      <label className="flex items-center gap-2">
        <span className="sr-only">Service</span>
        <Select value={currentProfessionSlug} onValueChange={handleProfessionChange}>
          <SelectTrigger className={triggerClass}>
            <Wrench className="size-4 text-muted-foreground" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {professions.map((profession) => (
              <SelectItem key={profession.id} value={profession.slug}>
                {profession.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>

      <label className="flex items-center gap-2">
        <span className="sr-only">City</span>
        <Select value={currentCitySlug} onValueChange={handleCityChange}>
          <SelectTrigger className={triggerClass}>
            <MapPin className="size-4 text-muted-foreground" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {cities.map((city) => (
              <SelectItem key={city.id} value={city.slug}>
                {city.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>
    </div>
  );
}
