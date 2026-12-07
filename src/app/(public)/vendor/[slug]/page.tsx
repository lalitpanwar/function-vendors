import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, CalendarDays, Check, X, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";

import { CATEGORY_ICONS } from "@/components/public/category-icons";
import { ContactButton, ProfileQrButton } from "@/components/public/ContactButtons";
import { Gallery } from "@/components/public/Gallery";
import { ReadMore } from "@/components/public/ReadMore";
import { QrCode } from "@/components/shared/QrCode/QrCode";
import { SITE_URL } from "@/lib/site-url";
import { AvatarTick } from "@/components/public/ui";

import { JsonLd } from "@/components/seo/JsonLd";
import { categoryPath, listingPath, rupees, vendorPath } from "@/lib/public-urls";
import { cloudinaryUrl } from "@/lib/cloudinary-image";
import { breadcrumbSchema, localBusinessSchema } from "@/lib/schema";
import { clampText, SITE_NAME } from "@/lib/seo";
import { AREA_META, CATEGORY_META, FUNCTION_META, PRICE_KIND_META } from "@/lib/taxonomy";
import { FoodTypeText } from "@/components/public/VegMark";
import { getCategoryFields, type FieldDef } from "@/lib/vendor-fields";
import { findLiveVendorBySlug, listLiveVendorSlugs } from "@/repositories/vendor/public.repository";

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
  return {
    title: `${title} | ${SITE_NAME}`,
    description: vendor.description ? clampText(vendor.description, 155) : `${title}। रेट देखें और सीधे कॉल या WhatsApp करें।`,
    alternates: { canonical: vendorPath(vendor.slug) },
  };
}

const UNIT_HI: Record<string, string> = { people: "लोग", plate: "प्लेट", members: "लोग", hours: "घंटे", days: "दिन", years: "साल" };

function formatDetail(field: FieldDef, value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (field.type === "boolean") return value ? "हाँ" : "नहीं";
  if (field.type === "number" && field.year) {
    const years = new Date().getFullYear() - Number(value);
    return years > 0 ? `${value} से · ${years} साल` : `${value} से`;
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

  const lowest = vendor.prices.length ? Math.min(...vendor.prices.map((p) => p.min)) : null;
  const avatar = cloudinaryUrl(vendor.profilePhoto, "avatar");
  const gallery = vendor.photos.flatMap((id) => {
    const thumb = cloudinaryUrl(id, "thumb");
    const large = cloudinaryUrl(id, "large");
    return thumb && large ? [{ id, thumb, large }] : [];
  });
  const schemaImages = [avatar && cloudinaryUrl(vendor.profilePhoto, "large"), ...gallery.map((g) => g.large)].filter((u): u is string => Boolean(u));

  const FallbackIcon = CATEGORY_ICONS[vendor.category];
  const profileUrl = `${SITE_URL}${vendorPath(vendor.slug)}`;
  const serviceAreas = vendor.serviceArea as (keyof typeof AREA_META)[];
  // Top tiles: what a customer decides on first: the rate, then this category's own key details
  // (capacity, AC, parking...). Where the vendor works and for which functions live in their own section below.
  const tileRows = details.filter((row) => row.tile !== null).sort((x, y) => x.tile! - y.tile!).slice(0, 3);
  const facts = [
    { label: "शुरुआती रेट", value: lowest != null ? rupees(lowest) : "फोन पर पूछें", food: false },
    ...tileRows.map((row) => ({ label: row.label, value: row.text, food: row.key === "foodType" })),
  ];
  const showAreasSection = serviceAreas.length > 0;
  const showFunctionsSection = vendor.functions.length > 0;
  const rest = details.filter((row) => !tileRows.includes(row));
  const checklist = rest.filter((row) => row.yesNo);
  const moreDetails = rest.filter((row) => !row.yesNo);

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

      <div className="border-b bg-white">
        <nav aria-label="breadcrumb" className="mx-auto max-w-6xl px-4 py-3 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-primary hover:underline">होम</Link> <span className="mx-1.5">/</span>
          <Link href={categoryPath(vendor.category)} className="hover:text-primary hover:underline">{categoryName}</Link> <span className="mx-1.5">/</span>
          <Link href={listingPath(vendor.area, vendor.category)} className="hover:text-primary hover:underline">{areaName}</Link>
        </nav>
      </div>

      <div className="mx-auto mt-6 grid max-w-6xl gap-6 px-4 lg:grid-cols-[1fr_340px] lg:items-start">
        <div className="min-w-0 space-y-6">
          {/* Identity */}
          <div className="relative rounded-2xl border bg-white p-5 sm:p-6">
            {/* Phones and tablets: QR icon in the corner (on desktop the QR sits in the sidebar). */}
            <div className="absolute top-3 right-3 lg:hidden">
              <ProfileQrButton url={profileUrl} name={vendor.name} iconOnly />
            </div>
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:gap-6 sm:text-left">
              <span className="relative shrink-0">
                <span className="flex size-32 items-center justify-center overflow-hidden rounded-full bg-accent ring-4 ring-[#dde0e6] sm:size-40">
                  {avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={avatar} alt={vendor.name} className="size-full object-cover" />
                  ) : (
                    <FallbackIcon className="size-14 text-ink/50" />
                  )}
                </span>
                {vendor.verified && <AvatarTick />}
              </span>
              <div className="min-w-0 space-y-2">
                <h1 className="font-display text-2xl leading-tight font-extrabold tracking-tight text-ink [overflow-wrap:anywhere] sm:text-3xl">{vendor.name}</h1>
                <p className="font-medium text-[#374151]">
                  <Link href={categoryPath(vendor.category)} className="hover:text-primary hover:underline">{categoryName}</Link>
                  {vendor.plan === "FEATURED" && <span className="ml-2 rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">खास वेंडर</span>}
                </p>
                <p className="inline-flex items-start gap-1.5 text-muted-foreground">
                  <MapPin className="mt-1 size-4 shrink-0" />
                  <span>{areaName}{vendor.address ? `, ${vendor.address}` : ""}</span>
                </p>
              </div>
            </div>

            <div className={`mt-5 grid grid-cols-2 items-stretch gap-2 ${facts.length >= 4 ? "lg:grid-cols-4" : facts.length === 3 ? "sm:grid-cols-3" : ""}`}>
              {facts.map((fact, index) => (
                <Fact key={fact.label} label={fact.label} value={fact.value} food={fact.food} wide={facts.length % 2 === 1 && index === facts.length - 1} />
              ))}
            </div>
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
                <p className="text-sm text-[#374151]">हमारी टीम इस वेंडर से मिलकर या बात करके नाम, पता और रेट पक्का कर चुकी है।</p>
              </div>
            </div>
          )}

          {gallery.length > 0 && (
            <Section title="काम की फोटो" count={`${gallery.length}`}>
              <Gallery images={gallery} name={vendor.name} />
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
              <p className="text-xs text-muted-foreground">पक्का रेट काम के हिसाब से तय होता है। फोन पर पूछ लें।</p>
            </Section>
          ))}

          {vendor.description && (
            <Section id="about" title={`${vendor.name} के बारे में`}>
              <ReadMore text={vendor.description} />
            </Section>
          )}

          {(showAreasSection || showFunctionsSection) && (
            <Section title="कहाँ और किसके लिए">
              {showAreasSection && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">इन इलाकों में सेवा</p>
                  <div className="flex flex-wrap gap-2">
                    {serviceAreas.map((a) => (
                      <Link key={a} href={listingPath(a, vendor.category)} className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition-colors hover:border-primary hover:text-primary">
                        <MapPin className="size-3.5 text-muted-foreground" />
                        {AREA_META[a].hi}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {showFunctionsSection && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">किस फंक्शन के लिए</p>
                  <div className="flex flex-wrap gap-2">
                    {vendor.functions.map((fn) => (
                      <span key={fn} className="rounded-full bg-accent px-3 py-1 text-sm font-medium text-ink">{FUNCTION_META[fn].hi}</span>
                    ))}
                  </div>
                </div>
              )}
            </Section>
          )}

          {checklist.length > 0 && (
            <Section title="सुविधाएँ और शर्तें">
              <ul className="grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
                {checklist.map((row) => (
                  <li key={row.key} className={`flex items-start gap-2.5 ${row.yesNo === "yes" ? "text-ink" : "text-muted-foreground"}`}>
                    {row.yesNo === "yes" ? <Check className="mt-0.5 size-5 shrink-0 text-emerald-600" /> : <X className="mt-0.5 size-5 shrink-0 text-muted-foreground/70" />}
                    <span className={row.yesNo === "no" ? "line-through decoration-muted-foreground/50" : "font-medium"}>{row.label}</span>
                    <span className="sr-only">{row.yesNo === "yes" ? "हाँ" : "नहीं"}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {moreDetails.length > 0 && (
            <Section title="विवरण">
              <dl className="divide-y">
                {moreDetails.map((row) => (
                  <div key={row.key} className="grid gap-1 py-3 sm:grid-cols-[220px_1fr] sm:gap-6">
                    <dt className="text-muted-foreground">{row.label}</dt>
                    <dd className="font-medium text-ink">{row.text}</dd>
                  </div>
                ))}
              </dl>
            </Section>
          )}

        </div>

        {/* Contact sidebar (desktop). On phones the bottom bar below does this job. */}
        <aside className="hidden lg:sticky lg:top-24 lg:block">
          <div className="space-y-4 rounded-2xl border bg-white p-6">
            <div>
              <p className="text-sm text-muted-foreground">शुरुआती रेट</p>
              <p className="font-display text-3xl font-extrabold text-ink">{lowest != null ? rupees(lowest) : "फोन पर पूछें"}</p>
            </div>
            <ContactButton slug={vendor.slug} kind="call" className="h-12 w-full text-base" />
            <ContactButton slug={vendor.slug} kind="whatsapp" className="h-12 w-full text-base" />
            <div className="flex items-center gap-4 border-t pt-4">
              <QrCode value={profileUrl} size={96} margin={1} label={`${vendor.name} का QR कोड`} className="shrink-0 rounded-md border" />
              <p className="text-xs leading-relaxed text-muted-foreground">इस वेंडर का QR कोड। फोन के कैमरे से स्कैन करके यही पेज खोलें या शेयर करें।</p>
            </div>
            <p className="flex items-center gap-1.5 border-t pt-4 text-sm text-[#374151]">
              <CalendarDays className="size-4 shrink-0 text-muted-foreground" />
              {SITE_NAME} पर {vendor.createdAt.toLocaleDateString("hi-IN", { month: "long", year: "numeric" })} से
            </p>
            <p className="text-xs text-muted-foreground">कॉल पर बोलें कि आपने {SITE_NAME} पर देखा। बुकिंग से पहले रेट पक्का कर लें।</p>
          </div>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t bg-white p-3 lg:hidden">
        <ContactButton slug={vendor.slug} kind="call" className="h-12" />
        <ContactButton slug={vendor.slug} kind="whatsapp" className="h-12">
          <MessageCircle className="size-5" /> WhatsApp
        </ContactButton>
      </div>
    </main>
  );
}

function Section({ id, title, count, children }: { id?: string; title: string; count?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 space-y-4 rounded-2xl border bg-white p-5 sm:p-6">
      <header className="flex items-baseline justify-between gap-3 border-b pb-3">
        <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
        {count && <span className="text-xs text-muted-foreground">{count}</span>}
      </header>
      {children}
    </section>
  );
}

function Fact({ label, value, wide, food }: { label: string; value: string; wide?: boolean; food?: boolean }) {
  return (
    <div className={`rounded-xl bg-[#f7f7f7] px-3.5 py-3 ${wide ? "col-span-2 sm:col-span-1" : ""}`}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-display text-[15px] leading-snug font-bold text-ink [overflow-wrap:anywhere]">{food ? <FoodTypeText text={value} /> : value}</p>
    </div>
  );
}
