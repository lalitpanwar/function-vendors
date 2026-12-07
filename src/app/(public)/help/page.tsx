import { JsonLd } from "@/components/seo/JsonLd";
import { faqSchema } from "@/lib/schema";
import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";

import { InfoPage, type InfoSection } from "@/components/public/InfoPage";
import { SupportContact } from "@/components/public/SupportContact";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Help Center",
  description: "Common questions about fved: contacting vendors, rates, bookings, listings and complaints.",
  path: "/help",
  openGraph: { locale: "en_IN" },
});

function Faqs({ items }: { items: [question: string, answer: string][] }) {
  return (
    <div className="divide-y rounded-xl border">
      {items.map(([question, answer]) => (
        <details key={question} className="group px-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3 font-medium text-ink [&::-webkit-details-marker]:hidden">
            {question}
            <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
          </summary>
          <p className="pb-3">{answer}</p>
        </details>
      ))}
    </div>
  );
}

const GROUPS: { id: string; title: string; items: [question: string, answer: string][] }[] = [
  {
    id: "customers",
    title: "Questions from customers",
    items: [
      ["How do I contact a vendor?", "Tap the call button (“कॉल करें”) on the vendor’s page. The number will appear, and you can speak to the vendor directly."],
      ["Do I pay anything to use the site?", "No. Finding vendors and seeing their numbers is free."],
      ["Can I book through the site?", "No. Bookings, advances and payments are made directly between you and the vendor."],
      ["Is the rate shown on the site final?", "No, it is an estimate. It can change with the date, items and work required, so please confirm the final price with the vendor."],
      ["What does “verified” mean?", "Our team has checked only that vendor’s name, phone number and location. Rates, quality of work and payments are not verified or guaranteed."],
      ["What should I check before booking?", "See their work first, get the date and rate in writing, and ask for a receipt for any advance you pay."],
    ],
  },
  {
    id: "vendors",
    title: "Questions from vendors",
    items: [
      ["How do I add my business?", "Send us your details as described on the Become a Vendor page. Our team will create your profile."],
      ["What does a listing cost?", "A basic listing is free. Being shown as a featured vendor may be a paid option."],
      ["How do I change my rates, photos or number?", "Send the new details to our team from the mobile number in your listing."],
      ["How do I remove my listing?", "Ask us from the mobile number given in your listing."],
    ],
  },
  {
    id: "complaints",
    title: "Complaints and wrong information",
    items: [
      ["A number or detail is wrong. What do I do?", "Send us the vendor’s name and the correct details."],
      ["A vendor did poor work. Is fved responsible?", "No. The agreement is between you and the vendor. Please still tell us, so that we can review the listing."],
    ],
  },
];

const sections: InfoSection[] = [
  ...GROUPS.map(({ id, title, items }) => ({ id, title, body: <Faqs items={items} /> })),
  {
    id: "email",
    title: "Still need help? Write to us",
    body: <SupportContact />,
  },
];

export default function HelpPage() {
  return (
    <>
      <JsonLd data={faqSchema(GROUPS.flatMap((group) => group.items.map(([question, answer]) => ({ question, answer }))))} />
      <InfoPage path="/help" title="Help Center" note="Answers to common questions" sections={sections} />
    </>
  );
}
