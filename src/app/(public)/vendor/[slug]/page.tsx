import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, MapPin, MessageCircle, Phone } from "lucide-react";

import { JsonLd } from "@/components/seo/JsonLd";
import { categoryPath, listingPath, rupees, vendorPath, whatsappLink } from "@/lib/public-urls";
import { cloudinaryUrl } from "@/lib/cloudinary-image";
import { breadcrumbSchema, localBusinessSchema } from "@/lib/schema";
import { SITE_NAME } from "@/lib/seo";
import { AREA_META, CATEGORY_META, FUNCTION_META, PRICE_KIND_META } from "@/lib/taxonomy";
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
    description: vendor.description || `${title}। रेट देखें और सीधे कॉल या WhatsApp करें।`,
    alternates: { canonical: vendorPath(vendor.slug) },
  };
}

function formatDetail(field: FieldDef, value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (field.type === "boolean") return value ? "हाँ" : "नहीं";
  if (field.type === "number") return `${Number(value).toLocaleString("en-IN")}${field.unit ? ` ${field.unit}` : ""}`;
  if (field.type === "multi" || field.type === "select") {
    const values = Array.isArray(value) ? value : [value];
    return values.map((v) => field.options.find((o) => o.value === v)?.label ?? String(v)).join(", ");
  }
  return String(value);
}

export default async function VendorPage({ params }: { params: Promise<Params> }) {
  const vendor = await findLiveVendorBySlug((await params).slug);
  if (!vendor) notFound();

  const categoryName = CATEGORY_META[vendor.category].hi;
  const areaName = AREA_META[vendor.area].hi;
  const details = getCategoryFields(vendor.category)
    .map((field) => ({ label: field.label, text: formatDetail(field, (vendor.details as Record<string, unknown>)[field.key]) }))
    .filter((row): row is { label: string; text: string } => Boolean(row.text));

  const sections = (["SERVICE", "PRODUCT"] as const)
    .map((kind) => ({ kind, items: vendor.prices.filter((price) => price.catalogItem.kind === kind) }))
    .filter((section) => section.items.length > 0);

  const lowest = vendor.prices.length ? Math.min(...vendor.prices.map((p) => p.min)) : null;
  const whatsapp = vendor.whatsapp ?? vendor.phone;
  const avatar = cloudinaryUrl(vendor.profilePhoto, "avatar");
  const gallery = vendor.photos.flatMap((id) => {
    const thumb = cloudinaryUrl(id, "thumb");
    const large = cloudinaryUrl(id, "large");
    return thumb && large ? [{ id, thumb, large }] : [];
  });
  const schemaImages = [avatar && cloudinaryUrl(vendor.profilePhoto, "large"), ...gallery.map((g) => g.large)].filter((u): u is string => Boolean(u));

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 pb-28 sm:pb-8">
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
          phone: vendor.phone,
          description: vendor.description,
          address: vendor.address,
          areaName: AREA_META[vendor.area].label,
          priceRange: lowest != null ? `from ${rupees(lowest)}` : null,
          images: schemaImages,
        })}
      />

      <nav aria-label="breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/" className="hover:underline">होम</Link> / <Link href={categoryPath(vendor.category)} className="hover:underline">{categoryName}</Link> /{" "}
        <Link href={listingPath(vendor.area, vendor.category)} className="hover:underline">{areaName}</Link>
      </nav>

      <header className="space-y-2">
        {avatar && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatar} alt={vendor.name} className="size-24 rounded-full border object-cover" />
        )}
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">{vendor.name}</h1>
          {vendor.verified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-sm font-medium text-emerald-700 dark:text-emerald-400">
              <BadgeCheck className="size-4" />
              Verified
            </span>
          )}
        </div>
        <p className="flex flex-wrap items-center gap-x-3 text-muted-foreground">
          <span>{categoryName}</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-4" />
            {areaName}
            {vendor.address ? `, ${vendor.address}` : ""}
          </span>
        </p>
        {vendor.description && <p>{vendor.description}</p>}
      </header>

      <div className="hidden gap-3 sm:flex">
        <a href={`tel:+91${vendor.phone}`} className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 font-medium text-primary-foreground">
          <Phone className="size-4" />
          {vendor.phone}
        </a>
        <a href={whatsappLink(whatsapp, `Namaste, ${vendor.name} ke baare me jaankari chahiye.`)} className="inline-flex h-11 items-center gap-2 rounded-lg border border-emerald-600/40 px-5 font-medium text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400">
          <MessageCircle className="size-4" />
          WhatsApp
        </a>
      </div>

      {gallery.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-heading text-lg font-semibold">फोटो</h2>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {gallery.map((image, index) => (
              <li key={image.id} className="aspect-square overflow-hidden rounded-xl border bg-muted">
                <a href={image.large} target="_blank" rel="noopener noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={image.thumb} alt={`${vendor.name} फोटो ${index + 1}`} loading={index < 4 ? "eager" : "lazy"} className="size-full object-cover" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {sections.map((section) => (
        <section key={section.kind} className="space-y-2">
          <h2 className="font-heading text-lg font-semibold">{PRICE_KIND_META[section.kind].hi} और रेट</h2>
          <div className="divide-y rounded-2xl border">
            {section.items.map((price) => (
              <div key={price.id} className="flex items-start justify-between gap-4 p-3">
                <div className="min-w-0">
                  <p className="font-medium">{price.catalogItem.name}</p>
                  {price.note && <p className="text-sm text-muted-foreground">{price.note}</p>}
                </div>
                <p className="shrink-0 text-right font-medium">
                  {rupees(price.min)}
                  {price.max && price.max > price.min ? ` - ${rupees(price.max)}` : ""}
                  <span className="block text-xs font-normal text-muted-foreground">{price.unit}</span>
                </p>
              </div>
            ))}
          </div>
        </section>
      ))}

      {details.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-heading text-lg font-semibold">जानकारी</h2>
          <dl className="grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2">
            {details.map((row) => (
              <div key={row.label} className="bg-card p-3">
                <dt className="text-xs text-muted-foreground">{row.label}</dt>
                <dd className="font-medium">{row.text}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {(vendor.functions.length > 0 || vendor.serviceArea.length > 0) && (
        <section className="space-y-2 text-sm">
          {vendor.functions.length > 0 && (
            <p>
              <span className="text-muted-foreground">किस फंक्शन के लिए: </span>
              {vendor.functions.map((fn) => FUNCTION_META[fn].hi).join(", ")}
            </p>
          )}
          {vendor.serviceArea.length > 0 && (
            <p>
              <span className="text-muted-foreground">इन इलाकों में सेवा: </span>
              {(vendor.serviceArea as (keyof typeof AREA_META)[]).map((a) => AREA_META[a].hi).join(", ")}
            </p>
          )}
        </section>
      )}

      <p className="text-xs text-muted-foreground">रेट वेंडर के बताए अनुसार हैं और बदल सकते हैं। बुकिंग से पहले फोन पर पक्का कर लें।</p>

      {/* Sticky on phones: the call button is always one tap away. */}
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t bg-background/95 p-3 backdrop-blur sm:hidden">
        <a href={`tel:+91${vendor.phone}`} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary font-medium text-primary-foreground">
          <Phone className="size-4" />
          कॉल करें
        </a>
        <a href={whatsappLink(whatsapp, `Namaste, ${vendor.name} ke baare me jaankari chahiye.`)} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-emerald-600/40 font-medium text-emerald-700 dark:text-emerald-400">
          <MessageCircle className="size-4" />
          WhatsApp
        </a>
      </div>
    </main>
  );
}
