import type { Metadata } from "next";

import { InfoPage, type InfoSection } from "@/components/public/InfoPage";
import { SupportContact } from "@/components/public/SupportContact";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Contact Us",
  description: "Contact the fved team, report wrong information or have your listing removed.",
  path: "/contact",
  openGraph: { locale: "en_IN" },
});

const sections: InfoSection[] = [
  {
    id: "team",
    title: "Our team",
    body: (
      <>
        <SupportContact />
      </>
    ),
  },
  {
    id: "vendor",
    title: "Talking to a vendor",
    body: (
      <>
        <p>For bookings, rates or dates, tap the call button (“कॉल करें”) on the vendor’s page. You will speak to the vendor directly.</p>
      </>
    ),
  },
  {
    id: "wrong",
    title: "Wrong information or complaints",
    body: (
      <>
        <p>If a vendor’s number, address, rate or photo is wrong, send us the vendor’s name and the correct details. Our team will review complaints and reply as soon as possible.</p>
      </>
    ),
  },
  {
    id: "remove",
    title: "Removing your listing",
    body: (
      <>
        <p>If you are a vendor and want your details to be changed or removed, contact us from the mobile number given in your listing.</p>
      </>
    ),
  },
];

export default function ContactPage() {
  return <InfoPage path="/contact" title="Contact Us" sections={sections} />;
}
