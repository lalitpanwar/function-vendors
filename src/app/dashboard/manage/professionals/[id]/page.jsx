import Link from "next/link";
import { ArrowLeft, BadgeCheck, ExternalLink, History, Images, PartyPopper } from "lucide-react";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { AvatarUpload } from "@/components/shared/AvatarUpload";
import { PROFESSIONAL_STATUS_LABEL as STATUS_LABEL } from "@/lib/professional-status";
import { buildProfessionalSlug } from "@/lib/professional-slug";
import { getProfessionalDetail } from "@/services/professional/get-professional-detail.service";
import { getLocationPickerData, getProfessionPickerData } from "@/services/master/get-picker-data.service";
import { ProfessionalStepsForm } from "@/components/professionals/ProfessionalStepsForm";
import { EditProfessionalDialog } from "@/components/professionals/EditProfessionalDialog";
import { SendNotificationButton } from "@/components/notifications/SendNotificationDialog";
import { ROUTES } from "@/lib/routes";
import { getProfessionalActivity } from "@/services/professional/professional-activity.service";
import { ActivityTimeline } from "@/components/professionals/ActivityTimeline";
import { ProfileChecklist } from "@/components/professionals/ProfileChecklist";
import { GalleryManager } from "@/components/gallery/GalleryManager";
import { ProfessionalGallery } from "@/components/gallery/ProfessionalGallery";
import { AssignProfessionalDialog } from "@/components/professionals/AssignProfessionalDialog";
import { getAssignableEmployees } from "@/services/professional/assign-professional.service";
import { currentUserHasPermission, requirePagePermission } from "@/lib/rbac";

export default async function ProfessionalDetailPage({ params, searchParams }) {
  await requirePagePermission(["MANAGE_PROFESSIONALS", "VERIFY_PROFESSIONALS"]);

  const { id } = await params;
  const { new: isNew } = await searchParams;
  const rawProfessional = await getProfessionalDetail(id);

  if (!rawProfessional) {
    notFound();
  }

  // Prisma's Decimal fields (service price, address lat/long) are class
  // instances, not plain objects — they can't cross the Server -> Client
  // boundary as props, so convert them to plain numbers before this data
  // reaches any "use client" form below.
  const professional = {
    ...rawProfessional,
    address: rawProfessional.address && {
      ...rawProfessional.address,
      latitude: rawProfessional.address.latitude ? Number(rawProfessional.address.latitude) : null,
      longitude: rawProfessional.address.longitude ? Number(rawProfessional.address.longitude) : null,
    },
    services: rawProfessional.services.map((service) => ({
      ...service,
      price: service.price ? Number(service.price) : null,
      service: service.service && {
        ...service.service,
        price: service.service.price ? Number(service.service.price) : null,
      },
    })),
  };

  const canManage = await currentUserHasPermission("MANAGE_PROFESSIONALS");
  const [locationData, professions, activity, assignableEmployees] = await Promise.all([
    getLocationPickerData(),
    getProfessionPickerData(),
    getProfessionalActivity(professional.id),
    canManage ? getAssignableEmployees() : [],
  ]);

  const joinedOn = new Date(professional.createdAt).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const publicSlug = buildProfessionalSlug({ name: professional.user?.name, professionalCode: professional.professionalCode });

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          <span className="inline-flex items-center gap-1.5">
            {professional.user?.name || "Unnamed"}
            {professional.status === "ACTIVE" && (
              <BadgeCheck className="size-5 fill-foreground text-background" title="Verified" />
            )}
          </span>
        }
        description={`${professional.professionalCode} · Joined ${joinedOn}`}
        action={
          <div className="flex items-center gap-2">
            {professional.status === "ACTIVE" && (
              <Button variant="outline" asChild>
                <a href={ROUTES.marketplace.professionalProfile(publicSlug)} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4" />
                  View Public Profile
                </a>
              </Button>
            )}
            <Button variant="outline" asChild>
              <Link href={ROUTES.manage.professionals}>
                <ArrowLeft className="h-4 w-4" />
                Back to Professionals
              </Link>
            </Button>
          </div>
        }
      />

      {isNew === "1" && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm">
          <PartyPopper className="mt-0.5 size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>
            <p className="font-semibold">Professional added.</p>
            <p className="text-muted-foreground">
              Fill the steps below (address → work → service areas), then do the verification call. Progress
              and every change are tracked on the right.
            </p>
          </div>
        </div>
      )}

      <Card>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap justify-end gap-2">
            <SendNotificationButton professionalId={professional.id} professionalName={professional.user?.name} />
            <EditProfessionalDialog professional={professional} />
          </div>

          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:text-left">
            <AvatarUpload
              userId={professional.userId}
              revalidatePath={ROUTES.manage.professionalDetail(professional.id)}
              name={professional.user?.name}
              avatarUrl={professional.user?.avatarUrl}
              size="size-20 sm:size-14"
            />

            <div className="grid gap-x-8 gap-y-2 text-sm sm:flex-1 sm:grid-cols-3 sm:gap-y-1">
              <div>
                <div className="text-muted-foreground">Phone</div>
                <div className="font-medium">{professional.user?.phone}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Email</div>
                <div className="font-medium">{professional.user?.email || "-"}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Experience</div>
                <div className="font-medium">
                  {professional.experience != null ? `${professional.experience} yrs` : "-"}
                </div>
              </div>
              <div>
                <div className="text-muted-foreground">Created by</div>
                <div className="font-medium">{professional.createdByEmployee?.user?.name || "-"}</div>
              </div>
              <div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  Assigned to
                  {canManage && (
                    <AssignProfessionalDialog
                      professionalId={professional.id}
                      professionalName={professional.user?.name}
                      currentEmployeeId={professional.assignedEmployeeId}
                      employees={assignableEmployees}
                    />
                  )}
                </div>
                <div className="font-medium">{professional.assignedEmployee?.user?.name || "Unassigned"}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Status</div>
                <StatusBadge status={STATUS_LABEL[professional.status] ?? professional.status} />
              </div>
            </div>
          </div>

          {professional.bio && (
            <p className="text-center text-sm text-muted-foreground sm:text-left">{professional.bio}</p>
          )}
        </CardContent>
      </Card>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
        <Card>
          <CardContent>
            <ProfessionalStepsForm
              professional={professional}
              professions={professions}
              locationData={locationData}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Images className="size-4" />
              Photos of work
            </CardTitle>
          </CardHeader>
          <CardContent>
            {canManage ? (
              <GalleryManager professionalId={professional.id} items={professional.gallery} mode="staff" />
            ) : professional.gallery.length > 0 ? (
              <ProfessionalGallery items={professional.gallery.filter((item) => item.isActive)} name={professional.user?.name} />
            ) : (
              <p className="text-sm text-muted-foreground">No photos yet.</p>
            )}
          </CardContent>
        </Card>
        </div>

        <div className="space-y-6 xl:sticky xl:top-20">
          <Card>
            <CardContent>
              <ProfileChecklist professional={professional} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <History className="size-4" />
                Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="max-h-[32rem] overflow-y-auto">
              <ActivityTimeline items={activity} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
