import Link from "next/link";

import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { StatCard } from "@/components/shared/StatCard";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAllUsers } from "@/services/user/get-all-users.service";
import { formatUserRow } from "../users/format-user";
import { RecentUsersTable } from "./RecentUsersTable";
import { ArrowRight, ShieldCheck, UserCheck, UserX, Users } from "lucide-react";

const RECENT_USERS_LIMIT = 5;

export default async function Dashboard({ searchParams }) {
  const { denied } = await searchParams;
  const users = await getAllUsers();

  const activeCount = users.filter((user) => user.isActive).length;
  const inactiveCount = users.length - activeCount;
  const verifiedCount = users.filter((user) => user.phoneVerified).length;

  const recentUsers = users.slice(0, RECENT_USERS_LIMIT).map(formatUserRow);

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
        <StatCard icon={ShieldCheck} label="Phone Verified" value={verifiedCount} hint={`of ${users.length} users`} />
      </div>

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
            <EmptyState icon={Users} title="No users yet" description="Users you create will show up here." />
          ) : (
            <RecentUsersTable data={recentUsers} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
