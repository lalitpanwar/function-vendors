import type { Metadata } from "next";
import Link from "next/link";
import { ReportLink } from "@/components/public/ReportLink";
import { notFound } from "next/navigation";
import { ArrowDown, BadgeCheck, Check, ChevronDown, MapPin, PartyPopper, Phone, ShieldCheck, X } from "lucide-react";

import { ContactButton, ProfileQrButton } from "@/components/public/ContactButtons";
import { Breadcrumbs } from "@/components/public/ui";
import { StickyCall } from "@/components/public/StickyCall";
import { VendorCard } from "@/components/public/VendorCard";
import { VendorGrid } from "@/components/public/VendorTile";
import { Gallery } from "@/components/public/Gallery";
import { ReadMore } from "@/components/public/ReadMore";
import { ShowMoreRows } from "@/components/public/ShowMoreRows";
import { SITE_URL } from "@/lib/site-url";

import { hallInfo } from "@/lib/hall-info";
import { VenueKinds } from "@/components/public/VenueKinds";
import { Occasions } from "@/components/public/Occasions";
import { vendorFaq } from "@/lib/vendor-faq";
import { JsonLd } from "@/components/seo/JsonLd";
import { categoryPath, listingPath, rupees, vendorPath } from "@/lib/public-urls";
import { cloudinaryUrl } from "@/lib/cloudinary-image";
import { breadcrumbSchema, faqSchema, localBusinessSchema } from "@/lib/schema";
import { clampText, SITE_NAME, buildMetadata } from "@/lib/seo";
import { AREA_META, CATEGORY_META, FUNCTION_META, PRICE_KIND_META } from "@/lib/taxonomy";
import { FoodTypeText } from "@/components/public/VegMark";
import { getCategoryFields, type FieldDef } from "@/lib/vendor-fields";
import { findLiveVendorBySlug, listLiveVendorSlugs, listRelatedVendors } from "@/repositories/vendor/public.repository";

export const revalidate = 3600;
export const dynamicParams = true;

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  try {
    return (await listLiveVendorSlugs()).map((vendor) => ({ slug: vendor.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const vendor = await findLiveVendorBySlug((await params).slug);
  if (!vendor) return {};
  const title = `${vendor.name} - ${CATEGORY_META[vendor.category].hi}, ${AREA_META[vendor.area].hi}`;
  const cover = cloudinaryUrl(vendor.photos[0] ?? vendor.profilePhoto, "large");
  return buildMetadata({
    title,
    description: vendor.description ? clampText(vendor.description, 155) : `${title}, गाज़ियाबाद। सेवाएँ, रेट और फोटो देखें और सीधे कॉल करें।`,
    path: vendorPath(vendor.slug),
    // The vendor's own cover photo is the share preview.
    image: cover ?? undefined,
  });
}

const UNIT_HI: Record<string, string> = { people: "लोग", plate: "प्लेट", members: "लोग", hours: "घंटे", days: "दिन", years: "साल" };

function formatDetail(field: FieldDef, value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (field.type === "boolean") return value ? "हाँ" : "नहीं";
  if (field.type === "number" && field.year) {
    const years = new Date().getFullYear() - Number(value);
    return years > 0 ? `${years} साल (${value} से)` : `${value} से`;
  }
  if (field.type === "number") return `${Number(value).toLocaleString("en-IN")}${field.unit ? ` ${UNIT_HI[field.unit] ?? field.unit}` : ""}`;
  if (field.type === "multi" || field.type === "select") {
    const values = Array.isArray(value) ? value : [value];
    return values.map((v) => (() => { const o = field.options.find((x) => x.value === v); return o?.hi ?? o?.label ?? String(v); })()).join(", ");
  }
  return String(value);
}

export default async function VendorPage({ params }: { params: Promise<Params> }) {
  const vendor = await findLiveVendorBySlug((await params).slug);
  if (!vendor) notFound();

  const related = await listRelatedVendors(vendor);
  const categoryName = CATEGORY_META[vendor.category].hi;
  const areaName = AREA_META[vendor.area].hi;
  const details = getCategoryFields(vendor.category)
    .map((field) => {
      const value = (vendor.details as Record<string, unknown>)[field.key];
      // A "no" answer is useful in the list below, but not worth a highlight tile.
      const highlight = field.tile !== undefined && !(field.type === "boolean" && !value);
      return { key: field.key, label: field.hi ?? field.label, text: formatDetail(field, value), tile: highlight ? field.tile! : null, yesNo: field.type === "boolean" ? (value ? "yes" : "no") : null };
    })
    .filter((row): row is { key: string; label: string; text: string; tile: number | null; yesNo: "yes" | "no" | null } => Boolean(row.text));

  const sections = (["SERVICE", "PRODUCT"] as const)
    .map((kind) => ({ kind, items: vendor.prices.filter((price) => price.catalogItem.kind === kind) }))
    .filter((section) => section.items.length > 0);

  const hall = vendor.category === "MARRIAGE_HALL" ? hallInfo(vendor.details as Record<string, unknown>) : null;
  const venueType = hall ? (vendor.details as Record<string, unknown>).venueType : null;
  const venueKinds = Array.isArray(venueType) ? (venueType as string[]) : [];
  const lowest = vendor.prices.length ? Math.min(...vendor.prices.map((p) => p.min)) : null;
  const photoIds = vendor.photos.length > 0 ? vendor.photos : vendor.profilePhoto ? [vendor.profilePhoto] : [];
  const gallery = photoIds.flatMap((id) => {
    const thumb = cloudinaryUrl(id, "card");
    const large = cloudinaryUrl(id, "large");
    const strip = cloudinaryUrl(id, "strip");
    return thumb && large && strip ? [{ id, thumb, large, strip }] : [];
  });
  const schemaImages = gallery.map((g) => g.large).filter((u): u is string => Boolean(u));

  const profileUrl = `${SITE_URL}${vendorPath(vendor.slug)}`;
  const serviceAreas = vendor.serviceArea as (keyof typeof AREA_META)[];
  // Top tiles: what a customer decides on first: the rate, then this category's own key details
  // (capacity, AC, parking...). The full list is in the "पूरी जानकारी" section below.
  const tileRows = details.filter((row) => row.tile !== null).sort((x, y) => x.tile! - y.tile!).slice(0, 3);
  const facts = [
    { label: "शुरुआती रेट", value: lowest != null ? rupees(lowest) : "फोन पर पूछें", food: false },
    ...tileRows.map((row) => ({ label: row.label, value: row.text, food: row.key === "foodType" })),
  ];

  const faq = vendorFaq({
    category: vendor.category,
    details: vendor.details as Record<string, unknown>,
    rows: details,
    lowest: lowest != null ? rupees(lowest) : null,
    areas: serviceAreas.map((area) => AREA_META[area].hi),
  });

  return (
    <main className="bg-[#e9ecf2] pb-28 lg:pb-12">
      <JsonLd
        data={breadcrumbSchema([
          { name: "होम", path: "/" },
          { name: categoryName, path: categoryPath(vendor.category) },
          { name: `${areaName} में ${categoryName}`, path: listingPath(vendor.area, vendor.category) },
          { name: vendor.name, path: vendorPath(vendor.slug) },
        ])}
      />
      <JsonLd
        data={localBusinessSchema({
          name: vendor.name,
          path: vendorPath(vendor.slug),
          description: vendor.description,
          address: vendor.address,
          areaName: AREA_META[vendor.area].label,
          priceRange: lowest != null ? `from ${rupees(lowest)}` : null,
          images: schemaImages,
        })}
      />

      <div className="mx-auto max-w-6xl px-4 pt-4">
        <Breadcrumbs
          crumbs={[
            { label: "होम", href: "/" },
            { label: categoryName, href: categoryPath(vendor.category) },
            { label: areaName, href: listingPath(vendor.area, vendor.category) },
          ]}
        />
      </div>

      <div className="mx-auto mt-4 max-w-6xl px-4">
        <div className="min-w-0 space-y-6">
          <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1 space-y-2">
                <h1 className="font-display text-2xl leading-tight font-extrabold tracking-tight text-ink [overflow-wrap:anywhere] sm:text-3xl">{vendor.name}</h1>
                <p className="font-medium text-[#374151]">
                  <Link href={categoryPath(vendor.category)} className="hover:text-primary hover:underline">{categoryName}</Link>
                  {vendor.plan === "FEATURED" && <span className="ml-2 rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">खास वेंडर</span>}
                  {vendor.verified && (
                    <span className="ml-2 inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 align-middle text-xs font-semibold text-emerald-700">
                      <BadgeCheck className="size-3.5" /> जाँचा हुआ
                    </span>
                  )}
                </p>
                <p className="flex items-start gap-1.5 text-muted-foreground">
                  <MapPin className="mt-1 size-4 shrink-0" />
                  <span>{areaName}{vendor.address ? `, ${vendor.address}` : ""}</span>
                </p>
                {vendor.functions.length > 0 && (
                  <p className="flex items-start gap-1.5 text-muted-foreground">
                    <PartyPopper className="mt-1 size-4 shrink-0" />
                    <span>
                      {vendor.functions.slice(0, 3).map((fn) => FUNCTION_META[fn].hi).join(", ")}
                      {vendor.functions.length > 3 && ` +${vendor.functions.length - 3} और`} के लिए
                    </span>
                  </p>
                )}
              </div>
            <div className="flex shrink-0 items-center gap-2 self-start">
              <ProfileQrButton url={profileUrl} name={vendor.name} iconOnly />
              {/* Phones have the fixed call bar at the bottom. */}
              <StickyCall slug={vendor.slug} name={vendor.name} detail={[categoryName, areaName, lowest != null ? `शुरुआती रेट ${rupees(lowest)}` : null].filter(Boolean).join(" · ")} />
            </div>
          </div>
          {gallery.length > 0 && (
          <div>
            <Gallery images={gallery} name={vendor.name} />
          </div>
        )}

          {/* Key details: one white strip, the rate first and largest. Cells share the width. */}
          <div>
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border sm:flex">
              {facts.map((fact, index) => (
                <Fact key={fact.label} label={fact.label} value={fact.value} food={fact.food} rate={index === 0} wide={facts.length % 2 === 1 && index === facts.length - 1} />
              ))}
            </dl>
            {vendor.description && (
              <a href="#about" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-ink hover:text-primary hover:underline">
                {vendor.name} के बारे में पढ़ें <ArrowDown className="size-4" />
              </a>
            )}
          </div>

          {vendor.verified && (
            <div className="flex items-start gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                <ShieldCheck className="size-5" />
              </span>
              <div>
                <p className="font-display font-bold text-ink">{SITE_NAME} ने जाँचा है</p>
                <p className="text-sm text-[#374151]">हमारी टीम ने इस वेंडर का नाम, फोन नंबर और लोकेशन जाँच ली है।</p>
              </div>
            </div>
          )}

          {hall && hall.facilities.length > 0 && (
            <Section title="हॉल की सुविधाएँ">
              <ul className="grid grid-cols-2 gap-x-4 gap-y-4 lg:grid-cols-3">
                {hall.facilities.map((item) => (
                  <li key={item.label} className={item.yes ? "flex items-start gap-2 font-medium text-ink" : "flex items-start gap-2 text-muted-foreground"}>
                    {item.yes ? <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" /> : <X className="mt-0.5 size-4 shrink-0 text-red-600" />}
                    {item.label}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {sections.map((section) => (
            <Section key={section.kind} title={`${PRICE_KIND_META[section.kind].hi} और रेट`} count={`${section.items.length}`}>
              <ul className="divide-y">
                {section.items.map((price) => (
                  <li key={price.id} className="flex items-center justify-between gap-4 py-3">
                    <div className="min-w-0">
                      <p className="font-medium text-ink">{price.catalogItem.name}</p>
                      {price.note && <p className="text-sm text-muted-foreground">{price.note}</p>}
                    </div>
                    <p className="shrink-0 text-right">
                      <span className="font-display font-bold text-ink">
                        {rupees(price.min)}
                        {price.max && price.max > price.min ? ` - ${rupees(price.max)}` : ""}
                      </span>
                      <span className="block text-xs text-muted-foreground">{price.unit}</span>
                    </p>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-muted-foreground">अंतिम रेट काम के हिसाब से तय होता है। फोन पर पूछ लें।</p>
            </Section>
          ))}

          {vendor.functions.length > 0 && (
            <Section title="किस फंक्शन के लिए सही">
              <Occasions items={vendor.functions.map((fn) => FUNCTION_META[fn].hi)} />
            </Section>
          )}

          {venueKinds.length > 0 && (
            <Section title="यह किस तरह की जगह है">
              <VenueKinds only={venueKinds} />
            </Section>
          )}

          {vendor.description && (
            <Section id="about" title={`${vendor.name} के बारे में`}>
              <ReadMore text={vendor.description} />
            </Section>
          )}

          {faq.length > 0 && (
            <Section title="अक्सर पूछे जाने वाले सवाल">
              <JsonLd data={faqSchema(faq)} />
              <div className="divide-y">
                {faq.map((item) => (
                  <details key={item.question} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3.5 font-medium text-ink [&::-webkit-details-marker]:hidden">
                      {item.question}
                      <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="pb-3.5 text-[#374151]">{item.answer}</p>
                  </details>
                ))}
              </div>
            </Section>
          )}

          {/* Everything essential in one place. */}
          <Section title="पूरी जानकारी">
            <ShowMoreRows>
              <Row label="वेंडर का नाम">{vendor.name}</Row>
              <Row label="कैटेगरी">
                <Link href={categoryPath(vendor.category)} className="hover:underline">{categoryName}</Link>
              </Row>
              <Row label="इलाका">
                <Link href={listingPath(vendor.area, vendor.category)} className="hover:underline">{areaName}</Link>
              </Row>
              {vendor.address && <Row label="पता">{vendor.address}</Row>}
              <Row label="शुरुआती रेट">{lowest != null ? rupees(lowest) : "फोन पर पूछें"}</Row>
              {sections.map((section) => (
                <Row key={section.kind} label={PRICE_KIND_META[section.kind].hi}>
                  {section.items.map((price) => price.catalogItem.name).join(", ")}
                </Row>
              ))}
              {serviceAreas.length > 0 && (
                <Row label="इन इलाकों में सेवा">
                  {serviceAreas.map((a, index) => (
                    <span key={a}>
                      {index > 0 && ", "}
                      <Link href={listingPath(a, vendor.category)} className="hover:underline">{AREA_META[a].hi}</Link>
                    </span>
                  ))}
                </Row>
              )}
              {vendor.functions.length > 0 && <Row label="किस फंक्शन के लिए">{vendor.functions.map((fn) => FUNCTION_META[fn].hi).join(", ")}</Row>}
              {details.map((row) => (
                <Row key={row.key} label={row.label}>
                  {row.yesNo ? (row.yesNo === "yes" ? "हाँ" : "नहीं") : row.key === "foodType" ? <FoodTypeText text={row.text} /> : row.text}
                </Row>
              ))}
              <Row label={`${SITE_NAME} पर कब से`}>{vendor.createdAt.toLocaleDateString("hi-IN", { month: "long", year: "numeric" })}</Row>
              {vendor.verified && <Row label="जाँच">नाम, फोन नंबर और लोकेशन</Row>}
              <Row label="फोन नंबर">कॉल बटन दबाने पर दिखेगा</Row>
            </ShowMoreRows>
          </Section>

          <div className="space-y-2 rounded-2xl border bg-white p-5 text-sm text-[#374151]">
            <p>
              <strong className="text-ink">ध्यान दें:</strong> {SITE_NAME} सिर्फ़ जानकारी दिखाता है। बुकिंग, पैसे का लेन-देन और काम आपके और वेंडर के बीच है। किसी विवाद, धोखाधड़ी या नुकसान के लिए {SITE_NAME} ज़िम्मेदार नहीं है। एडवांस देने से पहले खुद जाँच लें।{" "}
              <Link href="/terms#responsibility" className="font-medium underline">
                नियम पढ़ें
              </Link>
            </p>
            <ReportLink name={vendor.name} path={vendorPath(vendor.slug)} />
          </div>
        </div>

      </div>

      {related.length > 0 && (
        <section className="mx-auto mt-10 max-w-6xl space-y-5 px-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-xl font-extrabold text-ink">और {categoryName} वेंडर</h2>
            <Link href={categoryPath(vendor.category)} className="shrink-0 text-sm font-semibold text-ink hover:underline">
              सभी देखें
            </Link>
          </div>
          <VendorGrid>
            {related.map((item) => (
              <VendorCard key={item.id} vendor={item} />
            ))}
          </VendorGrid>
        </section>
      )}

      <div className="call-bar fixed inset-x-0 bottom-0 z-40 border-t bg-white p-3 lg:hidden">
        <ContactButton slug={vendor.slug} kind="call" className="h-12 w-full" />
      </div>
    </main>
  );
}

function Section({ id, title, count, children }: { id?: string; title: string; count?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 lg:scroll-mt-36 space-y-4 rounded-2xl border bg-white p-5 sm:p-6">
      <header className="flex items-baseline justify-between gap-3 border-b pb-3">
        <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
        {count && <span className="text-xs text-muted-foreground">{count}</span>}
      </header>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[130px_1fr] gap-3 py-2.5 sm:grid-cols-[220px_1fr] sm:gap-6">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 font-medium text-ink [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

function Fact({ label, value, wide, food, rate }: { label: string; value: string; wide?: boolean; food?: boolean; rate?: boolean }) {
  return (
    <div className={`flex-1 bg-white px-4 py-4 sm:px-6 sm:py-5 ${wide ? "col-span-2" : ""}`}>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className={`mt-1 font-display font-bold text-ink [overflow-wrap:anywhere] ${rate ? "text-2xl sm:text-3xl" : "text-lg sm:text-xl"}`}>{food ? <FoodTypeText text={value} /> : value}</dd>
    </div>
  );
}
