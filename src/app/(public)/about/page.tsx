import type { Metadata } from "next";
import Link from "next/link";

import { InfoPage, type InfoSection } from "@/components/public/InfoPage";
import { SITE_NAME, buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "About Us",
  description: "fved is a directory of function vendors in Ghukna, Nandgram, Sihani and nearby areas.",
  path: "/about",
  openGraph: { locale: "en_IN" },
});

const sections: InfoSection[] = [
  {
    id: "what",
    title: "What is fved?",
    body: (
      <>
        <p>{SITE_NAME} is a directory of function vendors in Ghukna, Nandgram, Sihani and nearby parts of Ghaziabad. For a wedding, engagement, jagran or any other function, you can find marriage halls, tent houses, caterers and other vendors in one place.</p>
      </>
    ),
  },
  {
    id: "how",
    title: "How it works",
    body: (
      <>
        <ul>
          <li>Choose a category or an area.</li>
          <li>See the vendor’s photos, services and rates.</li>
          <li>Tap the call button (“कॉल करें”) and talk to the vendor directly.</li>
        </ul>
        <p>Bookings and payments are made directly between you and the vendor. {SITE_NAME} does not take any commission or payment for bookings.</p>
      </>
    ),
  },
  {
    id: "verified",
    title: "What “verified” means",
    body: (
      <>
        <p>When a vendor is marked as verified (“जाँचा हुआ”), our team has checked only their name, phone number and location. Rates and quality of work are not verified, so please check for yourself before booking. See our <Link href="/terms#responsibility">terms</Link>.</p>
      </>
    ),
  },
  {
    id: "vendors",
    title: "For vendors",
    body: (
      <>
        <p>Want to list your business? Visit the <Link href="/vendor-join">Become a Vendor</Link> page.</p>
      </>
    ),
  },
];

export default function AboutPage() {
  return <InfoPage path="/about" title="About Us" sections={sections} />;
}
