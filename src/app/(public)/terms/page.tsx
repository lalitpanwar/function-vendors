import type { Metadata } from "next";
import Link from "next/link";

import { InfoPage, type InfoSection } from "@/components/public/InfoPage";
import { SITE_NAME, buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Terms & Conditions",
  description: "Rules for using fved: vendor information, bookings, payments and responsibility.",
  path: "/terms",
  openGraph: { locale: "en_IN" },
});

const sections: InfoSection[] = [
  {
    id: "service",
    title: "The service",
    body: (
      <>
        <p>{SITE_NAME} is a directory that shows information about function vendors. By using the site, you accept these terms.</p>
      </>
    ),
  },
  {
    id: "verification",
    title: "What we verify",
    body: (
      <>
        <p>For a vendor marked as verified (“जाँचा हुआ”), our team checks only the vendor’s <strong>name, phone number and location</strong>.</p>
        <p>We do not verify rates, quality of work, licences, past record, availability or anything else. Verification is not a recommendation or a guarantee, and details can change after we check them.</p>
      </>
    ),
  },
  {
    id: "rates",
    title: "Rates and information",
    body: (
      <>
        <p>Rates are indicative and can change with the date, items and work. Please confirm the final price with the vendor. We try to keep information correct, but we do not guarantee that every detail is accurate.</p>
      </>
    ),
  },
  {
    id: "responsibility",
    title: "Our responsibility",
    body: (
      <>
        <p>{SITE_NAME} only shows information. Vendors are independent businesses, not our employees, agents or partners.</p>
        <p>Any booking, advance, payment, product or service is an agreement between you and the vendor alone. {SITE_NAME} is not a party to it and, to the extent permitted by law, is not responsible or liable for any dispute, fraud, cheating, non-delivery, delay, poor quality, injury, damage or loss of money arising from it.</p>
        <p>Before paying, check the vendor yourself, put the agreed terms in writing and ask for a receipt. If you suspect fraud, contact the police. You may also report the vendor to us.</p>
      </>
    ),
  },
  {
    id: "featured",
    title: "Featured vendors",
    body: (
      <>
        <p>Some vendors are shown higher as featured vendors. These placements may be paid.</p>
      </>
    ),
  },
  {
    id: "vendors",
    title: "Rules for vendors",
    body: (
      <>
        <ul>
          <li>Give correct information and photos of your own work only.</li>
          <li>The vendor is responsible for the information in the listing and for the work and dealings with customers, including any claim or loss caused by false information or wrongful conduct.</li>
          <li>We may remove a wrong or misleading listing without notice.</li>
        </ul>
      </>
    ),
  },
  {
    id: "misuse",
    title: "Misuse",
    body: (
      <>
        <p>You must not collect numbers or data in bulk, send spam or harm the site.</p>
      </>
    ),
  },
  {
    id: "law",
    title: "Law and changes",
    body: (
      <>
        <p>These terms are governed by the laws of India. If they change, the new version will appear on this page. For questions, <Link href="/contact">contact us</Link>.</p>
      </>
    ),
  },
];

export default function TermsPage() {
  return <InfoPage path="/terms" title="Terms & Conditions" note="Effective date: 7 December 2026" sections={sections} />;
}
