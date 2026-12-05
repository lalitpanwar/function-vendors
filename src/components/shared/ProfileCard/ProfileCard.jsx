"use client";

import { Mail, Phone, Pencil } from "lucide-react";

import { AvatarUpload } from "@/components/shared/AvatarUpload";
import { FormDialog } from "@/components/shared/FormDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EditBasicProfileForm } from "./EditBasicProfileForm";

/**
 * ProfileCard
 *
 * The one "my profile" card used identically for every account type —
 * Super Admin, Admin, Executive, Verifier, and Professional. Shows
 * avatar/name/role/contact info; "Edit" opens a dialog to change
 * name/email/phone. The avatar itself changes independently, right on the
 * card (its own upload control), not through the dialog.
 *
 * @param {{id: string, name: string, email: string|null, phone: string|null, avatarUrl: string|null}} user
 * @param {string} roleLabel - e.g. "Super Admin", "Executive", "Professional"
 * @param {string} [code] - employeeCode / professionalCode, shown under the name
 * @param {boolean} [phoneEditable=true] - false for professionals (phone is their login id)
 * @param {boolean} [emailEditable=true] - false for staff (email is their login id)
 * @param {string} revalidatePathValue - page to revalidate after a successful edit
 * @param {React.ReactNode} [extra] - optional extra content (e.g. a status badge) below the contact info
 */
export function ProfileCard({
  user,
  roleLabel,
  code,
  phoneEditable = true,
  emailEditable = true,
  revalidatePathValue,
  extra,
}) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-5 p-6 text-center sm:flex-row sm:text-left">
        <AvatarUpload
          userId={user.id}
          revalidatePath={revalidatePathValue}
          name={user.name}
          avatarUrl={user.avatarUrl}
          size="size-20"
        />

        <div className="flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <h2 className="font-heading text-lg font-semibold">{user.name || "Unnamed"}</h2>
            {roleLabel && (
              <Badge variant="secondary" className="font-normal">
                {roleLabel}
              </Badge>
            )}
          </div>
          {code && <p className="text-xs text-muted-foreground">{code}</p>}

          <div className="flex flex-col gap-1 pt-1 text-sm text-muted-foreground sm:flex-row sm:items-center sm:gap-4">
            <span className="flex items-center justify-center gap-1.5 sm:justify-start">
              <Mail className="size-3.5" />
              {user.email || "-"}
            </span>
            <span className="flex items-center justify-center gap-1.5 sm:justify-start">
              <Phone className="size-3.5" />
              {user.phone || "-"}
            </span>
          </div>

          {extra}
        </div>

        <FormDialog
          trigger={
            <Button variant="outline" className="shrink-0">
              <Pencil className="h-4 w-4" />
              Edit
            </Button>
          }
          title="Edit Profile"
          description="Update your name, email, and phone."
        >
          {(close) => (
            <EditBasicProfileForm
              userId={user.id}
              user={user}
              revalidatePathValue={revalidatePathValue}
              phoneEditable={phoneEditable}
              emailEditable={emailEditable}
              onSuccess={close}
            />
          )}
        </FormDialog>
      </CardContent>
    </Card>
  );
}
