import { HardHat } from "lucide-react";

import { AuthCard } from "@/components/auth/AuthCard";
import ProfessionalLoginForm from "@/components/auth/professional-login-form";
import { LanguageProvider } from "@/components/i18n/LanguageProvider";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";
import { getLang } from "@/lib/i18n/server";
import { createTranslator } from "@/lib/i18n/dictionaries";
import { PROFESSIONAL_SIGNUP_ENABLED } from "@/lib/site-config";

// Bilingual like the professional dashboard — defaults to Hindi, with the
// language switch shown right on the card.
export default async function ProfessionalLoginPage() {
  const lang = await getLang();
  const t = createTranslator(lang);

  return (
    <LanguageProvider lang={lang}>
      <AuthCard
        icon={HardHat}
        title={PROFESSIONAL_SIGNUP_ENABLED ? t("login.title") : t("login.titleClosed")}
        description={PROFESSIONAL_SIGNUP_ENABLED ? t("login.description") : t("login.descriptionClosed")}
        topRight={<LanguageToggle />}
      >
        <ProfessionalLoginForm />
      </AuthCard>
    </LanguageProvider>
  );
}
