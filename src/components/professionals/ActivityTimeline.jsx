import { format, formatDistanceToNow } from "date-fns";
import { enIN } from "date-fns/locale";

import { cn } from "@/lib/utils";
import { ACTIVITY_ACTOR_LABEL, getActivityAction } from "@/data/professional-activity";

const ACTOR_STYLE = {
  STAFF: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  PROFESSIONAL: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  SYSTEM: "bg-muted text-muted-foreground",
};

export function ActorBadge({ type }) {
  return (
    <span className={cn("rounded px-1.5 py-0.5 text-[11px] font-medium", ACTOR_STYLE[type] ?? ACTOR_STYLE.SYSTEM)}>
      {ACTIVITY_ACTOR_LABEL[type] ?? type}
    </span>
  );
}

/** Who-did-what timeline for one professional, newest first. */
export function ActivityTimeline({ items }) {
  if (!items || items.length === 0) {
    return <p className="text-sm text-muted-foreground">No activity recorded yet.</p>;
  }

  return (
    <ol className="relative space-y-4 border-l pl-5">
      {items.map((item) => {
        const { label, icon: Icon } = getActivityAction(item.action);
        const at = new Date(item.createdAt);
        return (
          <li key={item.id} className="relative min-w-0">
            <span className="absolute top-0.5 -left-[31px] flex size-5 items-center justify-center rounded-full border bg-card">
              <Icon className="size-3 text-muted-foreground" />
            </span>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
              <span className="font-medium">{item.actorName || "Unknown"}</span>
              <ActorBadge type={item.actorType} />
              <span className="text-muted-foreground">· {label}</span>
            </div>
            <p className="mt-0.5 text-sm break-words text-muted-foreground">{item.summary}</p>
            <time
              dateTime={at.toISOString()}
              title={format(at, "d MMM yyyy, h:mm a")}
              className="text-xs text-muted-foreground/80"
            >
              {format(at, "d MMM, h:mm a")} · {formatDistanceToNow(at, { addSuffix: true, locale: enIN })}
            </time>
          </li>
        );
      })}
    </ol>
  );
}
