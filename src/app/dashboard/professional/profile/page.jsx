import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { ProfessionalProfileClient } from "@/components/professional/ProfessionalProfileClient";
import { findProfessionalByUserId } from "@/repositories/professional/professional.repository";
import { getProfessionalDetail } from "@/services/professional/get-professional-detail.service";
import { getLocationPickerData, getProfessionPickerData } from "@/services/master/get-picker-data.service";
import { ROUTES } from "@/lib/routes";
import { serializeProfessional } from "@/lib/serialize-professional";

export default async function ProfessionalProfilePage({ searchParams }) {
  const { edit } = await searchParams;
  const session = await auth();

  const own = await findProfessionalByUserId(session.user.id);
  if (!own) {
    redirect(ROUTES.auth.loginProfessional);
  }

  const professional = serializeProfessional(await getProfessionalDetail(own.id));

  const [locationData, professions] = await Promise.all([getLocationPickerData(), getProfessionPickerData()]);

  return (
    <ProfessionalProfileClient
      // Remount when ?edit changes (e.g. clicking another checklist item) so
      // the requested section's dialog opens.
      key={edit ?? "view"}
      professional={professional}
      professions={professions}
      locationData={locationData}
      initialEdit={edit ?? null}
    />
  );
}
