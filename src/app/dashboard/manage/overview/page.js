import Link from "next/link";

import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { StatCard } from "@/components/shared/StatCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { currentUserHasPermission } from "@/lib/rbac";
import { getInitials } from "@/lib/utils";
import { getAllUsers } from "@/services/user/get-all-users.service";
import { getAllProfessionals } from "@/services/professional/get-all-professionals.service";
import { formatUserRow } from "../users/format-user";
import { formatProfessionalRow } from "../professionals/format-professional";
import { RecentUsersTable } from "./RecentUsersTable";
import { ArrowRight, HardHat, ShieldCheck, UserCheck, UserX, Users } from "lucide-react";
import { NewBadge } from "@/components/shared/NewBadge";

const RECENT_USERS_LIMIT = 5;
const RECENT_PROFESSIONALS_LIMIT = 5;

export default async function Dashboard({ searchParams }) {
  const { denied } = await searchParams;
  const canVerifyProfessionals = await currentUserHasPermission("VERIFY_PROFESSIONALS");

  const [users, professionals] = await Promise.all([
    getAllUsers(),
    canVerifyProfessionals ? getAllProfessionals() : Promise.resolve(null),
  ]);

  const activeCount = users.filter((user) => user.isActive).length;
  const inactiveCount = users.length - activeCount;
  const verifiedCount = users.filter((user) => user.phoneVerified).length;

  const recentUsers = users.slice(0, RECENT_USERS_LIMIT).map(formatUserRow);

  // Split PENDING into fully-filled profiles (ready for a verification call)
  // and ones the professional is still filling in.
  const pendingRows = (professionals ?? [])
    .filter((p) => p.status === "PENDING")
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(formatProfessionalRow);
  const readyRows = pendingRows.filter((row) => !row.isIncomplete);
  const incompleteCount = pendingRows.length - readyRows.length;
  const recentPendingProfessionals = readyRows.slice(0, RECENT_PROFESSIONALS_LIMIT);

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Overview of your platform" />

      {denied === "1" && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          You don&apos;t have access to that page. Ask an admin if you need it.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Total Users" value={users.length} />
        <StatCard icon={UserCheck} label="Active Users" value={activeCount} />
        <StatCard icon={UserX} label="Inactive Users" value={inactiveCount} />
        <StatCard
          icon={ShieldCheck}
          label="Phone Verified"
          value={verifiedCount}
          hint={`of ${users.length} users`}
        />
      </div>

      {canVerifyProfessionals && (
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Ready to Verify</CardTitle>
              <CardDescription>
                {readyRows.length} complete profile{readyRows.length === 1 ? "" : "s"} waiting for a call
                {incompleteCount > 0 && ` · ${incompleteCount} still incomplete`}
              </CardDescription>
            </div>

            <Button variant="outline" size="sm" asChild>
              <Link href={ROUTES.manage.verification}>
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>

          <CardContent>
            {recentPendingProfessionals.length === 0 ? (
              <EmptyState
                icon={<HardHat className="size-5" />}
                title="Nothing to verify"
                description="Professionals show up here once they've filled in their whole profile."
              />
            ) : (
              <div className="divide-y">
                {recentPendingProfessionals.map((row) => (
                  <Link
                    key={row.id}
                    href={ROUTES.manage.professionalDetail(row.id)}
                    className="flex items-center justify-between gap-3 py-3 hover:bg-muted/50"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar>
                        {row.avatarUrl ? <AvatarImage src={row.avatarUrl} alt={row.name} /> : null}
                        <AvatarFallback>{getInitials(row.name)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-1.5 text-sm font-medium">
                          {row.name}
                          {row.isNew && <NewBadge />}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {row.professionalCode} · {row.profession}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground">{row.createdAt}</span>
                      <StatusBadge status={row.status} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Users</CardTitle>
            <CardDescription>Latest accounts created</CardDescription>
          </div>

          <Button variant="outline" size="sm" asChild>
            <Link href={ROUTES.manage.users}>
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>

        <CardContent>
          {recentUsers.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No users yet"
              description="Users you create will show up here."
            />
          ) : (
            <RecentUsersTable data={recentUsers} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
