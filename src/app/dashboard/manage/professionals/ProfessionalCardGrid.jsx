"use client";

import Link from "next/link";
import { BriefcaseBusiness, CalendarDays, MapPin, Phone, UserRound } from "lucide-react";

import { StatusBadge } from "@/components/shared/StatusBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import { ROUTES } from "@/lib/routes";
import { ProfessionalRowActions } from "./ProfessionalRowActions";
import { NewBadge } from "@/components/shared/NewBadge";

function Fact({ icon: Icon, children }) {
  return (
    <li className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
      <Icon className="size-4 shrink-0" />
      <span className="truncate">{children}</span>
    </li>
  );
}

/** Card view of the professionals list — same rows (and filters) as the table. */
export function ProfessionalCardGrid({ rows }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {rows.map((row) => (
        <div
          key={row.id}
          className="flex min-w-0 flex-col rounded-xl bg-card ring-1 ring-foreground/10 transition-shadow hover:shadow-md"
        >
          <div className="flex items-start gap-3 p-4">
            <Link href={ROUTES.manage.professionalDetail(row.id)} className="shrink-0">
              <Avatar className="size-12">
                {row.avatarUrl ? <AvatarImage src={row.avatarUrl} alt={row.name} /> : null}
                <AvatarFallback>{getInitials(row.name)}</AvatarFallback>
              </Avatar>
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-1.5">
                <Link
                  href={ROUTES.manage.professionalDetail(row.id)}
                  className="block truncate font-semibold hover:underline"
                >
                  {row.name}
                </Link>
                {row.isNew && <NewBadge />}
              </div>
              <p className="text-xs text-muted-foreground">{row.professionalCode}</p>
              <div className="mt-1.5">
                <StatusBadge status={row.status} />
              </div>
            </div>
            <ProfessionalRowActions professional={row} />
          </div>

          {row.missing?.length > 0 && (
            <p className="mx-4 rounded-lg bg-sky-500/10 px-3 py-1.5 text-xs text-sky-700 dark:text-sky-300">
              Missing: {row.missing.join(", ")}
            </p>
          )}

          <ul className="mt-auto grid gap-1.5 border-t p-4 sm:grid-cols-2">
            <Fact icon={BriefcaseBusiness}>
              {row.profession !== "-" ? row.profession : "No profession"}
              {row.experience != null ? ` · ${row.experience} yrs` : ""}
            </Fact>
            <Fact icon={Phone}>
              <a href={`tel:${row.phone}`} className="hover:underline">
                {row.phone}
              </a>
            </Fact>
            <Fact icon={MapPin}>{row.area !== "-" ? row.area : "No area"}</Fact>
            <Fact icon={UserRound}>{row.assignedTo}</Fact>
            <Fact icon={CalendarDays}>Joined {row.createdAt}</Fact>
          </ul>
        </div>
      ))}
    </div>
  );
}
