import type { Metadata } from "next";
import Link from "next/link";

import { InfoPage, type InfoSection } from "@/components/public/InfoPage";
import { SupportContact } from "@/components/public/SupportContact";
import { SITE_NAME, buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description: "What information fved keeps, how it is used and how you can have it removed.",
  path: "/privacy-policy",
  openGraph: { locale: "en_IN" },
});

const sections: InfoSection[] = [
  {
    id: "promise",
    title: "Our promise",
    body: (
      <>
        <p>We do not sell, rent or trade anyone’s data, and we do not manipulate or misuse it. We change a vendor’s details only to correct or update them.</p>
        <p>{SITE_NAME} is run by the {SITE_NAME} team in Ghaziabad, India.</p>
      </>
    ),
  },
  {
    id: "visitors",
    title: "Information about visitors",
    body: (
      <>
        <p>You do not need to create an account or fill in a form to browse {SITE_NAME}. We do not ask for your name or phone number, and we do not set advertising or tracking cookies.</p>
        <p>As with any website, the server that runs the site may record your IP address, browser details and the page you opened in its logs.</p>
      </>
    ),
  },
  {
    id: "vendors",
    title: "Information about vendors",
    body: (
      <>
        <p>For vendors, we keep the business name, mobile and WhatsApp numbers, address, area, services, rates and photos of their work.</p>
        <p>This information is shown publicly on the vendor’s page. Phone and WhatsApp numbers appear only when someone taps the call button.</p>
      </>
    ),
  },
  {
    id: "team",
    title: "Team accounts",
    body: (
      <>
        <p>For our team members’ accounts, we use names, contact details and a cookie that keeps them signed in.</p>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use and share information",
    body: (
      <>
        <p>We use the information to run the directory, check it and keep it correct.</p>
        <p>Our hosting, database and photo storage (Cloudinary) providers process data on our behalf so that the site can run. We may share information with a government authority when the law requires it.</p>
        <p>When you call or message a vendor, that conversation is covered by your phone company’s and WhatsApp’s own policies.</p>
      </>
    ),
  },
  {
    id: "security",
    title: "Security and how long we keep data",
    body: (
      <>
        <p>Only authorised team members can add or change information. We take reasonable steps to protect it, but no website can promise complete security.</p>
        <p>We keep a vendor’s information while it is needed for the listing. If you ask us to remove it, we delete it unless the law requires us to keep it.</p>
      </>
    ),
  },
  {
    id: "rights",
    title: "Your rights",
    body: (
      <>
        <p>You can ask to see, correct or delete the information we hold about you. To do so, <Link href="/contact">contact us</Link>.</p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <>
        <p>If this policy changes, the new version and its date will appear on this page.</p>
      </>
    ),
  },
  {
    id: "contact",
    title: "Privacy questions and grievances",
    body: (
      <>
        <p>For a privacy question or complaint, contact the {SITE_NAME} team. Please tell us your name, the listing concerned and the problem. We will look into it and reply as soon as we can.</p>
        <SupportContact />
      </>
    ),
  },
];

export default function PrivacyPage() {
  return <InfoPage path="/privacy-policy" title="Privacy Policy" note="Effective date: 7 December 2026" sections={sections} />;
}
