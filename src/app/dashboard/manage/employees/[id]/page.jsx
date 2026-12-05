import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";

import { isManagerEligible } from "@/lib/permissions";
import { currentUserHasPermission, requirePagePermission } from "@/lib/rbac";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AvatarUpload } from "@/components/shared/AvatarUpload";
import { getEmployeeDetail } from "@/services/office-user/get-employee-detail.service";
import { getAllEmployees } from "@/services/office-user/get-all-employees.service";
import { getLocationPickerData } from "@/services/master/get-picker-data.service";
import { EditEmployeeDialog } from "@/components/employees/EditEmployeeDialog";
import { EmployeeStatusPanel } from "@/components/employees/EmployeeStatusPanel";
import { EmployeeAreasForm } from "@/components/employees/EmployeeAreasForm";
import { TeamCard } from "@/components/employees/TeamCard";
import { ROUTES } from "@/lib/routes";
import { ReassignProfessionalsCard } from "@/components/employees/ReassignProfessionalsCard";
import { EmployeeEmailStatus } from "@/components/employees/EmployeeEmailStatus";
import {
  countProfessionalsAssignedTo,
  getAssignableEmployees,
} from "@/services/professional/assign-professional.service";

export default async function EmployeeDetailPage({ params }) {
  await requirePagePermission("MANAGE_EMPLOYEES");

  const { id } = await params;
  const employee = await getEmployeeDetail(id);

  if (!employee) {
    notFound();
  }

  const [canAssignManager, canManageProfessionals] = await Promise.all([
    currentUserHasPermission("ASSIGN_MANAGER"),
    currentUserHasPermission("MANAGE_PROFESSIONALS"),
  ]);

  const [allEmployees, locationData, assignedCount, assignableEmployees] = await Promise.all([
    getAllEmployees(),
    getLocationPickerData(),
    countProfessionalsAssignedTo(employee.id),
    canManageProfessionals ? getAssignableEmployees() : [],
  ]);

  const joinedOn = new Date(employee.createdAt).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const employeeRoleCodes = employee.user?.roles?.map((userRole) => userRole.role.code) || [];
  const roleLabel = employee.user?.roles?.length
    ? employee.user.roles.map((userRole) => userRole.role.displayName).join(", ")
    : "No role";
  const showTeamCard = isManagerEligible(employeeRoleCodes) || employee.teamMembers.length > 0;
  // Areas are tied to an active staff role — a terminated employee (role
  // removed on termination, see update-employee-status.service.js) has
  // nothing to be assigned to anymore, so don't show the section at all.
  const showAssignedAreas = employeeRoleCodes.length > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={employee.user?.name || "Unnamed"}
        description={`${employee.employeeCode} · Joined ${joinedOn}`}
        action={
          <Button variant="outline" asChild>
            <Link href={ROUTES.manage.employees}>
              <ArrowLeft className="h-4 w-4" />
              Back to Employees
            </Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="space-y-4">
          <div className="flex justify-end">
            <EditEmployeeDialog employee={employee} employees={allEmployees} canAssignManager={canAssignManager} />
          </div>

          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:text-left">
            <AvatarUpload
              userId={employee.userId}
              revalidatePath={ROUTES.manage.employeeDetail(employee.id)}
              name={employee.user?.name}
              avatarUrl={employee.user?.avatarUrl}
              size="size-20 sm:size-14"
            />

            <div className="grid gap-x-8 gap-y-2 text-sm sm:flex-1 sm:grid-cols-3 sm:gap-y-1">
              <div>
                <div className="text-muted-foreground">Phone</div>
                <div className="font-medium">{employee.user?.phone}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Email</div>
                <EmployeeEmailStatus
                  employeeId={employee.id}
                  email={employee.user?.email}
                  verified={Boolean(employee.user?.emailVerifiedAt)}
                />
              </div>
              <div>
                <div className="text-muted-foreground">Role</div>
                <div className="font-medium">{roleLabel}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Manager</div>
                <div className="font-medium">{employee.manager?.user?.name || "-"}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Joining Date</div>
                <div className="font-medium">
                  {new Date(employee.joiningDate).toLocaleDateString("en-IN", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {canManageProfessionals && (assignedCount > 0 || employee.status === "ACTIVE") && (
        <Card>
          <CardHeader>
            <CardTitle>Assigned Professionals</CardTitle>
          </CardHeader>
          <CardContent>
            <ReassignProfessionalsCard
              employeeId={employee.id}
              employeeName={employee.user?.name}
              count={assignedCount}
              employees={assignableEmployees.filter((e) => e.id !== employee.id)}
            />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Status</CardTitle>
        </CardHeader>
        <CardContent>
          <EmployeeStatusPanel employee={employee} />
        </CardContent>
      </Card>

      {showTeamCard && (
        <Card>
          <CardHeader>
            <CardTitle>Team</CardTitle>
          </CardHeader>
          <CardContent>
            <TeamCard manager={employee} allEmployees={allEmployees} canAssignManager={canAssignManager} />
          </CardContent>
        </Card>
      )}

      {showAssignedAreas && (
        <Card>
          <CardHeader>
            <CardTitle>Assigned Areas</CardTitle>
          </CardHeader>
          <CardContent>
            <EmployeeAreasForm
              employeeId={employee.id}
              existingAreas={employee.assignedAreas}
              locationData={locationData}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
