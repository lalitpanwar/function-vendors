import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import LoadingState from "./LoadingState";

/**
 * PageSectionLoading
 *
 * Drop into a route's `loading.js` for any page shaped like PageSection
 * (title + description + optional action, content in a Card) — mirrors its
 * layout so there's no shift once real data arrives.
 *
 * @param {number} [rows=6] - Skeleton rows to show inside the card.
 * @param {boolean} [withAction=true] - Whether to reserve space for a header action button.
 */
export function PageSectionLoading({ rows = 6, withAction = true }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
        {withAction && <Skeleton className="h-9 w-28 shrink-0" />}
      </div>

      <Card>
        <CardContent>
          <LoadingState variant="skeleton" rows={rows} />
        </CardContent>
      </Card>
    </div>
  );
}
