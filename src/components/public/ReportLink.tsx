import { Flag } from "lucide-react";

import { whatsappLink } from "@/lib/public-urls";
import { SUPPORT_EMAIL, SUPPORT_WHATSAPP } from "@/lib/site-config";
import { SITE_URL } from "@/lib/site-url";

/** "Report this listing": WhatsApp or email with the vendor filled in, else the contact page. */
export function ReportLink({ name, path }: { name: string; path: string }) {
  const message = `Complaint or wrong information about: ${name} (${SITE_URL}${path})`;
  const href = SUPPORT_WHATSAPP
    ? whatsappLink(SUPPORT_WHATSAPP, message)
    : SUPPORT_EMAIL
      ? `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(message)}`
      : "/contact";
  return (
    <a href={href} className="inline-flex items-center gap-1.5 font-medium text-ink hover:underline">
      <Flag className="size-4" /> गलत जानकारी या शिकायत बताएँ
    </a>
  );
}
