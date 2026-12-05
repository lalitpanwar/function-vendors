"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Check, EyeOff, Loader2, Star } from "lucide-react";
import { toast } from "sonner";

import { setReviewVisibilityAction } from "@/actions/review/set-review-visibility.action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/routes";

// "Waiting approval" is the default: nothing is public until someone approves it.
const FILTERS = [
  { value: "waiting", label: "Waiting approval" },
  { value: "approved", label: "Approved" },
  { value: "low", label: "1–2 stars" },
  { value: "all", label: "All" },
];

function Stars({ value }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={cn("size-3.5", s <= value ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30")}
        />
      ))}
    </span>
  );
}

function VisibilityButton({ row }) {
  const [isPending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      const result = await setReviewVisibilityAction(row.id, !row.visible);
      if (result?.success) toast.success(result.message);
      else toast.error(result?.message || "Something went wrong.");
    });
  }

  return (
    <Button size="sm" variant={row.visible ? "outline" : "default"} onClick={toggle} disabled={isPending}>
      {isPending ? <Loader2 className="animate-spin" /> : row.visible ? <EyeOff /> : <Check />}
      {row.visible ? "Hide" : "Approve"}
    </Button>
  );
}

/** Staff list of reviews: approve the waiting ones, hide any that break the rules. */
export function ReviewsModerationList({ rows }) {
  const [filter, setFilter] = useState("waiting");

  const shown = rows.filter((row) => {
    if (filter === "waiting") return !row.visible;
    if (filter === "approved") return row.visible;
    if (filter === "low") return row.rating <= 2;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Button
            key={f.value}
            size="sm"
            variant={filter === f.value ? "default" : "outline"}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </Button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No reviews match this filter.</p>
      ) : (
        <ul className="divide-y rounded-xl border">
          {shown.map((row) => (
            <li
              key={row.id}
              className={cn("flex flex-col gap-3 p-4 sm:flex-row sm:items-start", !row.visible && "bg-muted/40")}
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Stars value={row.rating} />
                  <span className="text-sm font-medium">{row.customerName}</span>
                  {row.customerPhone && <span className="text-xs text-muted-foreground">{row.customerPhone}</span>}
                  <span className="text-xs text-muted-foreground">· {row.createdAt}</span>
                  {!row.visible && <Badge variant="secondary">Waiting approval</Badge>}
                </div>
                <p className="text-sm">
                  for{" "}
                  <Link
                    href={ROUTES.manage.professionalDetail(row.professionalId)}
                    className="font-medium hover:underline"
                  >
                    {row.professionalName}
                  </Link>{" "}
                  <span className="text-muted-foreground">({row.professionalCode})</span>
                </p>
                {row.review ? (
                  <p className="text-sm whitespace-pre-line">{row.review}</p>
                ) : (
                  <p className="text-sm text-muted-foreground italic">No written review — rating only.</p>
                )}
              </div>
              <VisibilityButton row={row} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
