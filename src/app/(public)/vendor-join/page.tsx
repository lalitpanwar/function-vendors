import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/schema";
import type { Metadata } from "next";
import Link from "next/link";

import { PageHero, btn } from "@/components/public/ui";
import { ROUTES } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";
import { SUPPORT_WHATSAPP } from "@/lib/site-config";
import { whatsappLink } from "@/lib/public-urls";

export const metadata: Metadata = buildMetadata({
  title: "वेंडर बनें - अपना बिज़नेस मुफ़्त जोड़ें",
  description: "अपना फंक्शन वेंडर बिज़नेस घूकना, नंदग्राम और आसपास के ग्राहकों तक पहुँचाएँ। अपनी फोटो, रेट और सेवाएँ मुफ़्त लिस्ट करवाएँ।",
  path: "/vendor-join",
});

const steps = [
  { title: "अपनी जानकारी भेजें", text: "बिज़नेस का नाम, कैटेगरी, इलाका और फोन नंबर हमें बताएँ।" },
  { title: "हम प्रोफ़ाइल बनाते हैं", text: "आपकी फोटो, रेट और सेवाओं के साथ पूरी प्रोफ़ाइल तैयार की जाती है।" },
  { title: "ग्राहक सीधे संपर्क करते हैं", text: "लोग कैटेगरी और इलाके से खोजकर आपको कॉल या WhatsApp करते हैं।" },
];

export default function VendorJoinPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "होम", path: "/" }, { name: "वेंडर बनें", path: "/vendor-join" }])} />
      <PageHero crumbs={[{ label: "होम", href: "/" }, { label: "वेंडर बनें" }]} title="अपना वेंडर बिज़नेस जोड़ें" subtitle="अपने इलाके के ग्राहकों तक पहुँचें। लिस्टिंग मुफ़्त है।" />
      <div className="mx-auto max-w-3xl space-y-8 px-4 py-10">
        <ol className="space-y-3">
          {steps.map((step, i) => (
            <li key={step.title} className="flex gap-4 rounded-2xl border bg-white p-4">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">{i + 1}</span>
              <div>
                <h2 className="font-semibold text-ink">{step.title}</h2>
                <p className="mt-0.5 text-sm text-[#374151]">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="flex flex-col gap-3 sm:flex-row">
          {SUPPORT_WHATSAPP && (
            <a href={whatsappLink(SUPPORT_WHATSAPP, "Namaste, main apna vendor business list karwana chahta hu.")} className={`${btn.base} ${btn.whatsapp} h-12 px-7`}>
              WhatsApp पर जानकारी भेजें
            </a>
          )}
          <Link href={ROUTES.auth.loginOffice} className={`${btn.base} ${btn.outline} h-12 px-7`}>
            पहले से जुड़े हैं? लॉगिन करें
          </Link>
        </div>
      </div>
    </>
  );
}
