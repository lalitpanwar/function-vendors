import { whatsappLink } from "@/lib/public-urls";
import { SUPPORT_EMAIL, SUPPORT_WHATSAPP } from "@/lib/site-config";

/** The team's contact details, as far as they are configured. */
export function SupportContact() {
  if (!SUPPORT_EMAIL && !SUPPORT_WHATSAPP) return <p>Our email and WhatsApp number will be published here soon.</p>;
  return (
    <ul>
      {SUPPORT_EMAIL && (
        <li>
          Email: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
        </li>
      )}
      {SUPPORT_WHATSAPP && (
        <li>
          WhatsApp: <a href={whatsappLink(SUPPORT_WHATSAPP, "Hello")}>+{SUPPORT_WHATSAPP}</a>
        </li>
      )}
    </ul>
  );
}
