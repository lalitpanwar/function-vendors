# Project Brief: Function Vendor Directory

Hand this file to the coding assistant at the start of a session. It describes what we are building, what to reuse, and the rules to follow.

## 1. What we are building

A Hindi-first local directory of vendors for household functions (shaadi, sagai, mundan, jagran, bhandara, tehrvi, birthday, griha pravesh) in Ghaziabad.

- Users: families in Nandgram, Sihani, Ghukna, Sewa Nagar, Patel Nagar (more areas later) looking for a vendor's rate and phone number.
- Vendors: marriage halls, tent houses, halwai, DJ, light, water suppliers, balloon decorators, phool wale, etc.
- The core page is **category × area** (e.g. "Ghukna me marriage hall"). This page brings search traffic.
- Content language: Hindi (Devanagari or simple Hinglish). URL slugs: English.

## 2. Starting point

- This repo started as a copy of an older karigar listing portal. Its branding and karigar domain code are already removed (see git history). Reused: auth/login, role-based access, admin layout (sidebar, tables), Server Actions pattern.
- Brand name is **fved** (one constant: `SITE_NAME` in `src/lib/seo.js`).
- The admin UI and vendor fields will change a lot. There is no karigar form any more.

## 3. Stack (fixed, do not change without asking)

| Part | Choice |
|---|---|
| Framework | Next.js (App Router), TypeScript |
| Database | PostgreSQL on Neon (free tier) via Prisma |
| Validation | Zod |
| Mutations | Server Actions (admin and forms) |
| Images | Cloudinary |
| Hosting | Vercel (Hobby) for now, moving to a VPS later |

### Hosting rules

- Keep the app portable to a VPS: `output: 'standalone'` must build. Do not use Vercel-only services (Vercel KV, Blob, Edge Config, Vercel Postgres).
- Do not rely on Vercel image optimization. Use Cloudinary URLs with `f_auto,q_auto,w_<size>` via a custom `next/image` loader or `next-cloudinary`.
- Public SEO pages use Server Components + ISR (`revalidate`), so few server functions run.

## 4. Data model

Common fields live in columns. Category-specific fields live in a `details` JSON column, validated by a per-category config. Prices are a separate table because one vendor has several rates.

```prisma
model Vendor {
  id          String      @id @default(cuid())
  name        String
  slug        String      @unique
  category    Category
  phone       String
  whatsapp    String?
  area        Area
  address     String?
  serviceArea String[]
  functions   FunctionType[]
  description String?
  photos      String[]    // Cloudinary public_id only, never full URLs
  verified    Boolean     @default(false)
  status      VendorStatus @default(PENDING)   // only APPROVED is public
  rejectionReason String?
  createdById String?     // staff who added it
  approvedById String?    // staff who approved it
  approvedAt  DateTime?
  plan        Plan        @default(FREE)
  source      String?     // market visit, google maps, venue website, reference
  details     Json        @default("{}")
  prices      PriceItem[]
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt
}

model PriceItem {
  id            String      @id @default(cuid())
  vendorId      String
  vendor        Vendor      @relation(fields: [vendorId], references: [id], onDelete: Cascade)
  catalogItemId String
  catalogItem   CatalogItem @relation(fields: [catalogItemId], references: [id])
  note          String?     // "HD + hairstyle included"
  min           Int         // rupees
  max           Int?
  unit          String      // starts as the catalog item's defaultUnit
  @@unique([vendorId, catalogItemId])
}

// Services and products a vendor can pick from, per category.
model CatalogItem {
  id           String    @id @default(cuid())
  category     Category
  kind         PriceKind // SERVICE or PRODUCT
  name         String    // "Pre-wedding shoot", "Jaimala"
  slug         String
  defaultUnit  String?
  sortOrder    Int       @default(0)
  isActive     Boolean   @default(true)
  isApproved   Boolean   @default(true)   // false = proposed by staff, waiting for an approver
  proposedById String?
  @@unique([category, slug])
}


enum Category {
  MARRIAGE_HALL
  TENT_HOUSE
  HALWAI
  DJ_BAND_DHOL
  LIGHT_DECORATION
  WATER_SUPPLIER
  BALLOON_DECORATOR
  PHOOL_WALA
  GHODI_BAGGI
  JAGRAN_PARTY
  PANDIT
  BARTAN_RENT
  MEHNDI_ARTIST
  MAKEUP_ARTIST
  PHOTOGRAPHER
  CARD_PRINTING
  OTHER
}

enum Area { NANDGRAM SIHANI GHUKNA SEWA_NAGAR PATEL_NAGAR OTHER }

enum FunctionType { SHAADI SAGAI MUNDAN JAGRAN BHANDARA TEHRVI BIRTHDAY GRIHA_PRAVESH }

enum Plan { FREE FEATURED }

enum VendorStatus { PENDING APPROVED REJECTED }

enum PriceKind { SERVICE PRODUCT }
```

## 5. Category-specific fields (config-driven)

Put this in `lib/vendor-fields.ts`. The admin form, Zod validation and the public vendor page all read from it. Adding a category must only need a new entry here.

```ts
export type FieldDef =
  | { key: string; label: string; type: "number" | "text" | "boolean" }
  | { key: string; label: string; type: "select" | "multi"; options: string[] };

export const categoryFields: Partial<Record<Category, FieldDef[]>> = {
  MARRIAGE_HALL: [
    { key: "capacity", label: "Kitne log", type: "number" },
    { key: "venueType", label: "Venue", type: "multi", options: ["Marriage home", "Banquet hall", "Lawn", "Farm house", "Dharamshala"] }, // all venues share this category, see VENUE_GUIDE.md
    { key: "hasAC", label: "AC hai", type: "boolean" },
    { key: "outsideCatering", label: "Bahar ka halwai allowed", type: "boolean" },
    { key: "outsideDecor", label: "Bahar ka decorator allowed", type: "boolean" },
    { key: "parking", label: "Parking", type: "boolean" },
    { key: "rooms", label: "Kamre", type: "number" },
  ],
  TENT_HOUSE: [
    { key: "maxGuests", label: "Kitne logon tak ka tent", type: "number" },
    { key: "items", label: "Saman", type: "multi", options: ["Chairs", "Shamiyana", "Cooler", "Gadde", "Stage", "Bartan"] },
  ],
  HALWAI: [
    { key: "foodType", label: "Khana", type: "multi", options: ["Veg", "Non-veg"] },
    { key: "minPlates", label: "Kam se kam plate", type: "number" },
  ],
  WATER_SUPPLIER: [
    { key: "types", label: "Kya dete hain", type: "multi", options: ["Camper 20L", "Tanker", "Bottle"] },
    { key: "minOrder", label: "Kam se kam order", type: "number" },
  ],
  BALLOON_DECORATOR: [
    { key: "themes", label: "Theme", type: "multi", options: ["Birthday", "Baby shower", "Anniversary", "Welcome baby"] },
  ],
  PHOOL_WALA: [
    { key: "work", label: "Kaam", type: "multi", options: ["Mandap", "Jaimala", "Gaadi sajana", "Stage", "Puja"] },
  ],
};
```

### Services and products (catalog)

- Each category has its own list of services and products (`CatalogItem`). A photographer sees Pre-wedding shoot, Candid photography...; a phool wala sees Jaimala, Mandap sajawat... Seeded from `prisma/seeds/data/catalog.data.js`.
- The vendor form has two sections, **Services** and **Products**. Each is a dropdown of the catalog items of the vendor's category and kind. Choosing one fills the unit; staff enter the rate (min, max) and an optional note.
- If an item is missing, staff use "List me nahi hai" and type a name. It is saved as `CatalogItem` with `isApproved = false` and is usable only on that vendor until someone with `APPROVE_VENDORS` approves it. Approved items appear for everyone.
- Admin has a Catalog screen to add, rename, reorder, hide and approve items.
- If a vendor's category changes, items of the old category must be removed or re-picked before saving.
- The vendor page shows Services and Products under separate headings.
- Rented things (tent chair) are products with a unit like "per kursi per din".

Build a helper `buildDetailsSchema(category)` that turns this config into a Zod schema. Unknown keys are stripped.

## 6. Admin

- Route: `/admin`, `noindex`, `dynamic = "force-dynamic"`.
- Every Server Action starts with a session + role check. Server Actions are public POST endpoints, so a page-level check is not enough.
- Every input goes through Zod before Prisma.
- After create/update/delete of a vendor, call `revalidatePath` for: the vendor page, its category × area page, its category page and its area page.

### Approval workflow

- Staff with `MANAGE_VENDORS` (e.g. Executive) can add vendors and import the CSV. Everything they create is saved as `PENDING`.
- Only staff with `APPROVE_VENDORS` (Admin, Super Admin) can set `APPROVED` or `REJECTED` (with a reason). The Server Action must check this permission and ignore any `status` sent by a non-approver.
- Public pages, sitemap and `generateStaticParams` read only `status = APPROVED`.
- Admin-created vendors may be saved as `APPROVED` directly.
- A non-approver can edit only their own `PENDING` or `REJECTED` vendors. Editing makes a `REJECTED` one `PENDING` again.
- The vendor-join form creates a `PENDING` vendor with no `createdById`.
- `verified` (checked on the ground) is separate from `status` (allowed to be published).

### Admin screens, in priority order

1. **Vendors list**: spreadsheet-like table. Columns: name, category, area, phone, verified, plan, updated. Filters by category, area, verified. Inline toggle for verified.
2. **Vendor form** (one component for all categories): common fields, then the category fields rendered from `categoryFields`, then a repeatable price list, then photo upload.
3. **CSV import**: upload the data-collection sheet as CSV, preview rows, then insert. Columns match the Google Sheet: name, category, phone, area, rate min, rate max, rate unit, whatsapp, functions, service area, photo, verified, will pay, customer source, data source, date, notes.

### Photo upload

- Signed upload: a Server Action creates the Cloudinary signature after the role check.
- Max 8 photos per vendor, max 5 MB each. Folder: `vendors/<vendorId>/`.
- Store only `public_id`.

## 7. Public pages and URLs

| Page | URL | Notes |
|---|---|---|
| Home | `/` | Search (category + area), category icons, area list |
| Category | `/[category]` e.g. `/marriage-hall` | All areas |
| Area | `/area/[area]` e.g. `/area/ghukna` | All categories |
| Category × area | `/[area]/[category]` e.g. `/ghukna/marriage-hall` | Main SEO page: intro, vendor list, rate range, FAQ |
| Vendor | `/vendor/[slug]` | Name, call + WhatsApp buttons (sticky on mobile), price list, category fields, photos, service area |
| Function | `/function/[type]` e.g. `/function/jagran` | Checklist + vendors needed |
| Vendor join | `/vendor-join` | Simple form, goes to admin for approval |

- `generateStaticParams` for every category × area pair that has at least one vendor; ISR for the rest.
- Schema.org: `LocalBusiness` on vendor pages, `BreadcrumbList` everywhere, `FAQPage` on category × area pages.
- Sitemap split by area.
- Phone shown as click-to-call `tel:` and WhatsApp `https://wa.me/91XXXXXXXXXX`.

## 8. Order of work

1. Branding cleanup (done), set up new `.env` (new Neon DB, Cloudinary keys, new auth secret). Use a new database, never one from an older project.
2. Replace the Prisma schema with section 4. Run `prisma migrate reset` on the new database.
3. `lib/vendor-fields.ts` + `buildDetailsSchema`.
4. Admin: vendors list, then vendor form, then photo upload, then CSV import.
5. Public: vendor page, then category × area page, then category/area/home pages.
6. SEO: metadata, schema.org, sitemap, robots.
7. Vendor join form.

## 9. Do not

- Do not scrape Google Maps, JustDial or any site. Vendor data comes from manual collection and the CSV import.
- Do not copy descriptions or photos from other directories.
- Do not add Google AdSense.
- Do not add paid services. Everything must run on free tiers for now.
- Do not change the stack or add large libraries without asking.
