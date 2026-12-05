"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, Clock3, ExternalLink, Pencil, Plus } from "lucide-react";

import { updateOwnProfessionalAddressAction } from "@/actions/professional/update-own-professional-address.action";
import { updateOwnProfessionalProfessionsAction } from "@/actions/professional/update-own-professional-professions.action";
import { updateOwnProfessionalServiceAreasAction } from "@/actions/professional/update-own-professional-service-areas.action";
import { updateOwnProfessionalServicesAction } from "@/actions/professional/update-own-professional-services.action";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { AddressForm } from "@/components/professionals/AddressForm";
import { ProfessionsServicesForm } from "@/components/professionals/ProfessionsServicesForm";
import { PublicProfilePreview } from "@/components/professionals/PublicProfilePreview";
import { ServiceAreasForm } from "@/components/professionals/ServiceAreasForm";
import { AvatarUpload } from "@/components/shared/AvatarUpload";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PROFILE_STEP_KEYS, getProfileSteps } from "@/lib/professional-profile-steps";
import { PROFESSIONAL_STATUS_LABEL as STATUS_LABEL } from "@/lib/professional-status";
import { buildProfessionalSlug } from "@/lib/professional-slug";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/routes";
import { OwnProfileForm } from "./OwnProfileForm";
import { GalleryManager } from "@/components/gallery/GalleryManager";

function Section({ title, complete, onEdit, editLabel, children }) {
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-xs">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-heading text-base font-semibold">
          {title}
          {complete === false && <span className="size-2 rounded-full bg-muted-foreground" aria-hidden />}
        </h2>
        {onEdit && (
          <Button variant={complete === false ? "default" : "outline"} size="sm" onClick={onEdit}>
            {complete === false ? <Plus className="size-3.5" /> : <Pencil className="size-3.5" />}
            {editLabel}
          </Button>
        )}
      </div>
      {children}
    </section>
  );
}

function Field({ label, value, emptyLabel }) {
  return (
    <div className="space-y-0.5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn("text-sm font-medium", !value && "font-normal text-muted-foreground")}>{value || emptyLabel}</p>
    </div>
  );
}

/**
 * ProfessionalProfileClient
 *
 * The professional's own profile: every section is visible at a glance and
 * has its own Edit button that opens just that form in a dialog — no
 * all-or-nothing edit mode. `initialEdit` (from `?edit=<key>`, e.g. the
 * Overview checklist) opens one section straight away.
 */
export function ProfessionalProfileClient({ professional, professions, locationData, initialEdit = null }) {
  const router = useRouter();
  const { t, lang } = useLanguage();
  const [editing, setEditing] = useState(PROFILE_STEP_KEYS.includes(initialEdit) ? initialEdit : null);

  const steps = getProfileSteps(professional);
  const complete = Object.fromEntries(steps.map((step) => [step.key, step.complete]));
  const stepsLeft = steps.filter((step) => !step.complete).length;
  // Nothing to verify until every section is filled in.
  const isIncomplete = professional.status === "PENDING" && stepsLeft > 0;
  const locale = lang === "hi" ? "hi-IN" : "en-IN";
  const formatDate = (value) =>
    new Date(value).toLocaleDateString(locale, { year: "numeric", month: "short", day: "numeric" });
  const publicSlug = buildProfessionalSlug({ name: professional.user?.name, professionalCode: professional.professionalCode });

  function closeEditor() {
    setEditing(null);
    // Drop ?edit= so a refresh doesn't reopen the dialog, and refetch so the
    // view reflects what the form just saved.
    router.replace(ROUTES.professional.profile, { scroll: false });
    router.refresh();
  }

  const editLabel = (key) => (complete[key] ? t("common.edit") : t("common.add"));
  const address = professional.address;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">{t("profile.title")}</h1>
          <p className="text-sm text-muted-foreground">
            {t("profile.subtitle", { code: professional.professionalCode, date: formatDate(professional.createdAt) })}
          </p>
        </div>
        {professional.status === "ACTIVE" && (
          <Button variant="outline" asChild>
            <a href={ROUTES.marketplace.professionalProfile(publicSlug)} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="size-4" />
              {t("overview.viewPublic")}
            </a>
          </Button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {/* Basic details */}
          <Section
            title={t("profile.basic")}
            complete={complete.profile}
            onEdit={() => setEditing("profile")}
            editLabel={editLabel("profile")}
          >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <AvatarUpload
                userId={professional.userId}
                revalidatePath={ROUTES.professional.profile}
                name={professional.user?.name}
                avatarUrl={professional.user?.avatarUrl}
                size="size-20"
              />
              <div className="grid flex-1 gap-4 sm:grid-cols-2">
                <Field label={t("profile.name")} value={professional.user?.name} emptyLabel={t("profile.notSet")} />
                <Field label={t("profile.phone")} value={professional.user?.phone} emptyLabel={t("profile.notSet")} />
                <Field
                  label={t("profile.experience")}
                  value={professional.experience != null ? t("profile.years", { count: professional.experience }) : null}
                  emptyLabel={t("profile.notSet")}
                />
                <Field label={t("profile.email")} value={professional.user?.email} emptyLabel={t("profile.notSet")} />
                <div className="sm:col-span-2">
                  <Field label={t("profile.bio")} value={professional.bio} emptyLabel={t("profile.notSet")} />
                </div>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 border-t pt-4">
              <StatusBadge
                status={isIncomplete ? "Incomplete" : (STATUS_LABEL[professional.status] ?? professional.status)}
                label={t(`status.${isIncomplete ? "INCOMPLETE" : professional.status}`)}
              />
              <span className="text-xs text-muted-foreground">{professional.professionalCode}</span>
            </div>
          </Section>

          {/* Address */}
          <Section
            title={t("profile.address")}
            complete={complete.address}
            onEdit={() => setEditing("address")}
            editLabel={editLabel("address")}
          >
            {address ? (
              <p className="text-sm leading-relaxed">
                {[address.addressLine1, address.addressLine2, address.landmark].filter(Boolean).join(", ")}
                <br />
                {[address.locality?.name, address.city?.name, address.state?.name].filter(Boolean).join(", ")} –{" "}
                {address.pincode}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">{t("profile.noAddress")}</p>
            )}
          </Section>

          {/* Work & prices */}
          <Section
            title={t("profile.services")}
            complete={complete.professions}
            onEdit={() => setEditing("professions")}
            editLabel={editLabel("professions")}
          >
            {professional.professions.length > 0 ? (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {professional.professions.map((p) => (
                    <span
                      key={p.id}
                      className={cn(
                        "rounded-full px-2.5 py-1 text-xs font-medium",
                        p.isPrimary ? "bg-muted text-foreground" : "bg-muted text-muted-foreground"
                      )}
                    >
                      {p.profession.name}
                      {p.isPrimary ? ` · ${t("profile.primary")}` : ""}
                    </span>
                  ))}
                </div>
                {professional.services.length > 0 && (
                  <div className="divide-y rounded-xl border">
                    {professional.services.map((s) => (
                      <div key={s.id} className="flex items-center justify-between px-3 py-2.5 text-sm">
                        <span>{s.service.name}</span>
                        <span className="font-semibold">{s.price != null ? `₹${s.price}` : "–"}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">{t("profile.noServices")}</p>
            )}
          </Section>

          {/* Service areas */}
          <Section
            title={t("profile.areas")}
            complete={complete.areas}
            onEdit={() => setEditing("areas")}
            editLabel={editLabel("areas")}
          >
            {professional.serviceAreas.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {professional.serviceAreas.map((a) => (
                  <span key={a.id} className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                    {a.coversEntireCity
                      ? t("profile.entireCity", { city: a.city.name })
                      : `${a.locality?.name ? `${a.locality.name}, ` : ""}${a.city.name}`}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">{t("profile.noAreas")}</p>
            )}
          </Section>

          {/* Verification */}
          <Section title={t("profile.verification")}>
            {isIncomplete ? (
              <p className="flex items-start gap-2 text-sm text-muted-foreground">
                <Clock3 className="mt-0.5 size-4 shrink-0 text-sky-500" />
                {t("overview.notice.INCOMPLETE", { left: stepsLeft, total: steps.length })}
              </p>
            ) : professional.status === "PENDING" || !professional.verificationCallType ? (
              <p className="flex items-start gap-2 text-sm text-muted-foreground">
                <Clock3 className="mt-0.5 size-4 shrink-0 text-amber-500" />
                {t("profile.verificationPending")}
              </p>
            ) : (
              <p className="flex items-start gap-2 text-sm">
                <BadgeCheck className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                {professional.verificationCallType === "VIDEO" ? t("profile.verifiedVideo") : t("profile.verifiedAudio")}
                {professional.verifiedAt && ` ${t("profile.verifiedOn", { date: formatDate(professional.verifiedAt) })}`}
              </p>
            )}
          </Section>

          <Section title={t("profile.gallery")}>
            <GalleryManager professionalId={professional.id} items={professional.gallery ?? []} mode="own" />
          </Section>
        </div>

        <div className="lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-2xl border bg-card p-5 shadow-xs">
            <p className="mb-4 text-center text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {t("preview.title")}
            </p>
            <PublicProfilePreview professional={professional} />
          </div>
        </div>
      </div>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && closeEditor()}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? t(`profile.editTitle.${editing}`) : ""}</DialogTitle>
            <DialogDescription>{editing ? t(`step.${editing}.desc`) : ""}</DialogDescription>
          </DialogHeader>

          {editing === "profile" && <OwnProfileForm professional={professional} onSuccess={closeEditor} />}

          {editing === "address" && (
            <AddressForm
              professionalId={professional.id}
              address={professional.address}
              locationData={locationData}
              onSuccess={closeEditor}
              action={updateOwnProfessionalAddressAction}
            />
          )}

          {editing === "professions" && (
            <ProfessionsServicesForm
              professionalId={professional.id}
              professions={professions}
              existingProfessions={professional.professions}
              existingServices={professional.services}
              onSuccess={closeEditor}
              professionsAction={updateOwnProfessionalProfessionsAction}
              servicesAction={updateOwnProfessionalServicesAction}
            />
          )}

          {editing === "areas" && (
            <ServiceAreasForm
              professionalId={professional.id}
              existingAreas={professional.serviceAreas}
              locationData={locationData}
              onSuccess={closeEditor}
              action={updateOwnProfessionalServiceAreasAction}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
