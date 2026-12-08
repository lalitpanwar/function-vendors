"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Area, Category, FunctionType } from "@prisma/client";
import { ArrowLeft, ArrowRight, Cake, Check, Flower2, Gem, Heart, House, Music, Scissors, Utensils, ChevronsUpDown, CircleCheck, Loader2, Save, TriangleAlert, Wine, Hand, Gift, Baby, Users } from "lucide-react";
import { toast } from "sonner";

import { createVendorAction, updateVendorAction } from "@/actions/vendor/vendor.actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { COMMON_UNITS, AREA_META, AREAS, CATEGORIES, CATEGORY_META, FUNCTIONS, FUNCTION_META, VENDOR_STATUSES, VENDOR_STATUS_META } from "@/lib/taxonomy";
import { getCategoryFields } from "@/lib/vendor-fields";
import { CategoryDetails } from "./CategoryDetails";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChoiceTiles } from "./ChoiceTiles";
import { PhoneField } from "./PhoneField";
import { PhotoSection } from "./PhotoSection";
import { PriceSection } from "./PriceSection";
import { ToggleChips } from "./ToggleChips";
import { emptyVendorForm, type CatalogOption, type FormErrors, type VendorFormState } from "./types";

type Props = {
  mode: "create" | "edit";
  vendorId?: string;
  initial?: VendorFormState;
  catalog: CatalogOption[];
  /** What this staff member may do (decided on the server, enforced there again). */
  canApprove: boolean;
  canVerify: boolean;
  listHref: string;
  /** Server-built image URLs for photos already saved. */
  photoPreviews?: Record<string, string>;
  photosEnabled: boolean;
};

const areaOptions = AREAS.map((value) => ({ value, label: AREA_META[value].label }));
const FUNCTION_ICONS = {
  SHAADI: Heart,
  SAGAI: Gem,
  MUNDAN: Scissors,
  JAGRAN: Music,
  BHANDARA: Utensils,
  TEHRVI: Flower2,
  BIRTHDAY: Cake,
  GRIHA_PRAVESH: House,
  RECEPTION: Wine,
  RING_CEREMONY: Gem,
  HALDI_MEHNDI: Hand,
  SANGEET: Music,
  ANNIVERSARY: Heart,
  GOD_BHARAI: Gift,
  NAAMKARAN: Baby,
  FAMILY_PARTY: Users,
} satisfies Record<FunctionType, unknown>;
const functionOptions = FUNCTIONS.map((value) => ({ value, label: FUNCTION_META[value].label, hint: FUNCTION_META[value].hi, icon: FUNCTION_ICONS[value] }));

function Section({ title, description, children }: { step?: number; title: string; description?: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-2.5 text-base">
          {title}
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-6">{children}</CardContent>
    </Card>
  );
}

/** 25 chars, lowercase letters and digits: same shape as a cuid, so it can become the vendor id. */
function newDraftId() {
  const bytes = crypto.getRandomValues(new Uint8Array(25));
  return Array.from(bytes, (b) => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("");
}

const STEP_LABELS = ["Vendor", "Contact", "Functions", "Details", "Rates", "Photos", "Review"];

function Stepper({ steps, current, onGo }: { steps: { label: string; done: boolean; error: boolean }[]; current: number; onGo: (index: number) => void }) {
  return (
    <ol className="mx-auto flex max-w-4xl items-center">
      {steps.map((s, index) => (
        <li key={s.label} className={cn("flex items-center", index < steps.length - 1 && "flex-1")}>
          <button
            type="button"
            onClick={() => onGo(index)}
            aria-current={index === current ? "step" : undefined}
            className={cn("flex items-center gap-2 rounded-lg px-1.5 py-1.5 text-sm font-medium transition-colors hover:bg-muted", index === current ? "text-foreground" : "text-muted-foreground")}
          >
            <span
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                s.error ? "bg-destructive text-white" : index === current ? "bg-logo text-white" : s.done ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-muted",
              )}
            >
              {s.done && index !== current && !s.error ? <Check className="size-3.5" /> : index + 1}
            </span>
            <span className={cn(index === current ? "inline" : "hidden md:inline")}>{s.label}</span>
          </button>
          {index < steps.length - 1 && <div className={cn("mx-1 h-px flex-1", s.done ? "bg-emerald-500/40" : "bg-border")} />}
        </li>
      ))}
    </ol>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-sm text-destructive">{message}</p> : null;
}

export default function VendorForm({ mode, vendorId, initial, catalog: initialCatalog, canApprove, canVerify, listHref, photoPreviews = {}, photosEnabled }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<VendorFormState>(initial ?? { ...emptyVendorForm, status: canApprove ? "APPROVED" : "PENDING" });
  const [catalog, setCatalog] = useState(initialCatalog);
  const [draftId, setDraftId] = useState(newDraftId);
  const [previews, setPreviews] = useState(photoPreviews);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState("");
  const [pending, startTransition] = useTransition();
  const [step, setStep] = useState(0);
  const [priceTab, setPriceTab] = useState<"SERVICE" | "PRODUCT">("SERVICE");
  const [catOpen, setCatOpen] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const addAnother = useRef(false);

  // Areas the person ticked themselves (kept when the shop area changes), as opposed to the shop area itself.
  const manualAreas = useRef(new Set<Area>(initial?.serviceArea ?? []));

  function changeShopArea(next: Area | "") {
    setForm((prev) => {
      let served = prev.serviceArea;
      // The old shop area only stays if it was ticked on purpose.
      if (prev.area && !manualAreas.current.has(prev.area)) served = served.filter((a) => a !== prev.area);
      if (next && !served.includes(next)) served = [...served, next];
      return { ...prev, area: next, serviceArea: served };
    });
    if (errors.area) setErrors(({ area: _removed, ...rest }) => rest);
  }

  function changeServedAreas(next: Area[]) {
    const extras = next.filter((a) => a !== form.area);
    manualAreas.current = new Set(extras);
    set("serviceArea", form.area ? [form.area, ...extras.filter((a) => a !== form.area)] : extras);
  }

  const set = <K extends keyof VendorFormState>(key: K, value: VendorFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors(({ [key]: _removed, ...rest }) => rest);
  };

  const hasDetails = getCategoryFields(form.category || undefined).length > 0;
  const serviceRows = form.prices.filter((row) => catalog.find((c) => c.id === row.catalogItemId)?.kind !== "PRODUCT");
  const productRows = form.prices.filter((row) => catalog.find((c) => c.id === row.catalogItemId)?.kind === "PRODUCT");

  function changeCategory(next: Category) {
    if (next === form.category) return;
    const hadData = form.prices.length > 0 || Object.keys(form.details).length > 0;
    setForm((prev) => ({ ...prev, category: next, prices: [], details: {} }));
    if (hadData) toast.info("Category changed: fill in the details and rates again for this category.");
  }

  function setRows(kind: "SERVICE" | "PRODUCT", rows: VendorFormState["prices"]) {
    const other = form.prices.filter((row) => (catalog.find((c) => c.id === row.catalogItemId)?.kind === "PRODUCT") !== (kind === "PRODUCT"));
    set("prices", [...other, ...rows]);
  }

  function payload() {
    const num = (value: string) => (value.trim() === "" ? undefined : Number(value));
    return {
      ...(mode === "create" ? { id: draftId } : {}),
      photos: form.photos,
      profilePhoto: form.profilePhoto,
      name: form.name,
      category: form.category,
      phone: form.phone,
      whatsapp: form.sameWhatsapp ? form.phone : form.whatsapp,
      area: form.area,
      address: form.address,
      serviceArea: form.area ? [...new Set([form.area, ...form.serviceArea])] : form.serviceArea,
      functions: form.functions,
      description: form.description,
      source: form.source,
      details: form.details,
      prices: form.prices.map((row) => ({
        catalogItemId: row.catalogItemId,
        min: num(row.min),
        max: num(row.max) ?? null,
        unit: row.unit,
        note: row.note,
      })),
      ...(canApprove ? { status: form.status, rejectionReason: form.rejectionReason } : {}),
      ...(canVerify ? { verified: form.verified, plan: form.plan } : {}),
    };
  }

  function submit(another: boolean, advance = false) {
    addAnother.current = another;
    setFormError("");
    startTransition(async () => {
      const result = mode === "edit" && vendorId ? await updateVendorAction(vendorId, payload()) : await createVendorAction(payload());
      if (result.success) {
        toast.success(result.message);
        if (advance) {
          // Edit: saved in place, go on to the next step.
          setErrors({});
          setStep((current) => Math.min(current + 1, STEP_LABELS.length - 1));
          topRef.current?.scrollIntoView({ behavior: "smooth" });
          return;
        }
        if (mode === "create" && another) {
          manualAreas.current = new Set();
          setForm({ ...emptyVendorForm, status: canApprove ? "APPROVED" : "PENDING", category: form.category, area: form.area, serviceArea: form.area ? [form.area] : [] });
          setPreviews({});
          setDraftId(newDraftId());
          setErrors({});
          topRef.current?.scrollIntoView({ behavior: "smooth" });
          return;
        }
        router.push(listHref);
        router.refresh();
        return;
      }
      const fieldErrors = ("errors" in result ? result.errors : {}) as FormErrors;
      setErrors(fieldErrors);
      setFormError(result.message);
      const failing = Object.keys(fieldErrors).map(stepOfError);
      if (failing.length) setStep(Math.min(...failing));
      toast.error(result.message);
      setTimeout(() => errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
    });
  }


  const LAST = STEP_LABELS.length - 1;
  const stepOfError = (key: string) =>
    /^(name|category|description)$/.test(key) ? 0 : /^(phone|whatsapp|area|address|serviceArea|duplicateId)$/.test(key) ? 1 : /^functions/.test(key) ? 2 : /^details/.test(key) ? 3 : /^prices/.test(key) ? 4 : key === "photos" ? 5 : 6;
  const stepLabel = (index: number) => (index === 3 && form.category === "MARRIAGE_HALL" ? "Venue details" : STEP_LABELS[index]);
  const errorSteps = new Set(Object.keys(errors).map(stepOfError));
  const steps = [
    { label: STEP_LABELS[0], done: Boolean(form.name.trim() && form.category), error: errorSteps.has(0) },
    { label: STEP_LABELS[1], done: Boolean(form.phone.trim() && form.area), error: errorSteps.has(1) },
    { label: STEP_LABELS[2], done: form.functions.length > 0, error: errorSteps.has(2) },
    { label: stepLabel(3), done: Object.keys(form.details).length > 0, error: errorSteps.has(3) },
    { label: STEP_LABELS[4], done: form.prices.length > 0, error: errorSteps.has(4) },
    { label: STEP_LABELS[5], done: form.photos.length > 0 || Boolean(form.profilePhoto), error: errorSteps.has(5) },
    { label: STEP_LABELS[6], done: false, error: errorSteps.has(6) },
  ];

  function goNext() {
    if (step === 0 && !(form.name.trim() && form.category)) return void toast.error("Enter the name and choose a category.");
    if (step === 1 && !(form.phone.trim() && form.area)) return void toast.error("Enter the phone number and area.");
    // Editing: validate on the server and save before moving on.
    if (mode === "edit") return submit(false, true);
    setStep(Math.min(step + 1, LAST));
    topRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  const errorCount = Object.keys(errors).length;
  // First message of every step that has an error, so the person sees what and where.
  const errorSummary = [...errorSteps].sort().map((stepIndex) => ({ step: stepIndex, message: Object.entries(errors).find(([key]) => key !== "duplicateId" && stepOfError(key) === stepIndex)?.[1] ?? "" }));
  const summary = useMemo(
    () => [
      { label: "Name, category", done: Boolean(form.name.trim() && form.category) },
      { label: "Phone, area", done: Boolean(form.phone.trim() && form.area) },
      { label: "Functions", done: form.functions.length > 0 },
      { label: `Rates (${form.prices.length})`, done: form.prices.length > 0 },
    ],
    [form],
  );

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (step < LAST) goNext();
        else submit(false);
      }}
      className="space-y-6"
    >
      <div ref={topRef} className="scroll-mt-20" />

      <Stepper steps={steps} current={step} onGo={setStep} />

      <div className="mx-auto max-w-4xl space-y-6">
          <div className={step === 0 ? "space-y-6" : "hidden"}>
          <Section step={1} title="Who is the vendor?" description="Business name, what they do, and a short intro customers will read.">
            <div className="space-y-1.5">
              <Label htmlFor="name">
                Vendor / business name <span className="text-destructive">*</span>
              </Label>
              <Input id="name" value={form.name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set("name", e.target.value)} placeholder="e.g. Sharma Tent House" autoComplete="off" aria-invalid={Boolean(errors.name)} />
              <FieldError message={errors.name} />
            </div>

            <div className="space-y-2">
              <Label>
                Category <span className="text-destructive">*</span>
              </Label>
              <Popover open={catOpen} onOpenChange={setCatOpen}>
                <PopoverTrigger asChild>
                  <Button type="button" variant="outline" role="combobox" aria-expanded={catOpen} aria-invalid={Boolean(errors.category)} className={cn("h-10 w-full justify-between font-normal", form.category && "border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300")}>
                    {form.category ? (
                      <span>
                        {CATEGORY_META[form.category].label} <span className="ml-1 text-muted-foreground">{CATEGORY_META[form.category].hi}</span>
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Choose a category...</span>
                    )}
                    <ChevronsUpDown className="size-4 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-(--radix-popover-trigger-width) p-0">
                  <Command>
                    <CommandInput placeholder="Search category..." />
                    <CommandList>
                      <CommandEmpty>No category found.</CommandEmpty>
                      <CommandGroup>
                        {CATEGORIES.map((value) => (
                          <CommandItem
                            key={value}
                            value={`${CATEGORY_META[value].label} ${CATEGORY_META[value].hi}`}
                            onSelect={() => {
                              changeCategory(value);
                              setCatOpen(false);
                            }}
                          >
                            <span className="flex-1">{CATEGORY_META[value].label}</span>
                            <span className="text-xs text-muted-foreground">{CATEGORY_META[value].hi}</span>
                            {form.category === value && <Check className="size-4" />}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              <FieldError message={errors.category} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description">About the vendor (optional)</Label>
              <p className="text-xs text-muted-foreground">Shown on the vendor page and read by Google, so a longer write-up helps (150 to 400 words is good). Use blank lines to make paragraphs. Mention the areas served, the services, years in business and what makes them different.</p>
              <Textarea
                id="description"
                rows={14}
                maxLength={5000}
                value={form.description}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => set("description", e.target.value)}
                placeholder="Write a few lines customers will read: what the vendor does best, years in business, anything special (free delivery, late-night booking...)"
                className="min-h-72 resize-y leading-relaxed"
              />
              <p className="text-right text-xs tabular-nums text-muted-foreground">{form.description.length}/5000</p>
              <FieldError message={errors.description} />
            </div>
          </Section>

          </div>

          <div className={step === 1 ? "space-y-6" : "hidden"}>
          <Section step={2} title="Phone and location" description="Customers will call or WhatsApp this number.">
            <div className="grid gap-5 sm:grid-cols-2">
              <PhoneField id="phone" label="Mobile number" required value={form.phone} onChange={(v) => set("phone", v)} error={errors.phone} test="call" />
              <div className="space-y-2">
                <PhoneField id="whatsapp" label="WhatsApp number" value={form.sameWhatsapp ? form.phone : form.whatsapp} disabled={form.sameWhatsapp} onChange={(v) => set("whatsapp", v)} error={errors.whatsapp} test="whatsapp" />
                <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                  <Switch checked={form.sameWhatsapp} onCheckedChange={(checked: boolean) => set("sameWhatsapp", checked)} />
                  WhatsApp is the same number
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <Label>
                Which area is the shop / office in <span className="text-destructive">*</span>
              </Label>
              <ToggleChips single options={areaOptions} value={form.area ? [form.area] : []} onChange={(next) => changeShopArea(next[0] ?? "")} />
              <FieldError message={errors.area} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="address">Full address (optional)</Label>
              <Input id="address" value={form.address} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set("address", e.target.value)} placeholder="street, landmark" aria-invalid={Boolean(errors.address)} />
              <FieldError message={errors.address} />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Label>Areas they serve</Label>
                  <Badge variant="secondary">Select multiple</Badge>
                  <span className="text-xs text-muted-foreground">{form.serviceArea.length} selected</span>
                </div>
                <Button type="button" variant="ghost" size="sm" onClick={() => changeServedAreas(form.serviceArea.length === AREAS.length ? [] : [...AREAS])}>
                  {form.serviceArea.length === AREAS.length ? "Clear" : "Select all"}
                </Button>
              </div>
              <ToggleChips options={areaOptions} value={form.serviceArea} locked={form.area ? [form.area] : []} onChange={changeServedAreas} />
              <p className="text-xs text-muted-foreground">
                Tap every area this vendor can serve. Customers in each selected area will find this vendor.{form.area ? " The shop area (with the lock) is always included." : ""}
              </p>
            </div>
          </Section>

          </div>

          <div className={step === 2 ? "space-y-6" : "hidden"}>
          <Section step={3} title="Functions" description="Shaadi, jagran, bhandara... whatever this vendor works for.">
            <div className="flex justify-end">
              <Button type="button" variant="ghost" size="sm" onClick={() => set("functions", form.functions.length === FUNCTIONS.length ? [] : [...FUNCTIONS])}>
                {form.functions.length === FUNCTIONS.length ? "Clear" : "Select all"}
              </Button>
            </div>
            <ChoiceTiles options={functionOptions} value={form.functions} onChange={(next) => set("functions", next)} />
            <FieldError message={errors.functions} />
          </Section>

          </div>

          <div className={step === 3 ? "space-y-6" : "hidden"}>
          {hasDetails ? (
            <Section step={4} title={`${form.category ? CATEGORY_META[form.category].label : ""} details`} description="Fill what you know. Leave the rest empty.">
              <CategoryDetails category={form.category} value={form.details} onChange={(next) => set("details", next)} errors={errors} />
            </Section>
          ) : (
            <Section step={4} title="Details" description="Choose a category in the first step to see its questions." >
              <Button type="button" variant="outline" onClick={() => setStep(0)}>Choose category</Button>
            </Section>
          )}

          </div>

          <div className={step === 4 ? "space-y-6" : "hidden"}>
          <Section step={5} title="Services, products and rates" description="Tick everything this vendor offers, then fill the rate for each. Missing item? Type it in the picker.">
            <Tabs value={priceTab} onValueChange={(v: string) => setPriceTab(v as "SERVICE" | "PRODUCT")}>
              <TabsList>
                <TabsTrigger value="SERVICE" className="gap-2 px-4">Services <Badge variant="secondary" className="h-4 min-w-4 px-1 text-[10px]">{serviceRows.length}</Badge></TabsTrigger>
                <TabsTrigger value="PRODUCT" className="gap-2 px-4">Products <Badge variant="secondary" className="h-4 min-w-4 px-1 text-[10px]">{productRows.length}</Badge></TabsTrigger>
              </TabsList>
              <TabsContent value="SERVICE" className="pt-2">
            <PriceSection kind="SERVICE" category={form.category} catalog={catalog} rows={serviceRows} allRows={form.prices} errors={errors} onRowsChange={(rows) => setRows("SERVICE", rows)} onCatalogAdd={(item) => setCatalog((prev) => [...prev, item])} />
              </TabsContent>
              <TabsContent value="PRODUCT" className="pt-2">
            <PriceSection kind="PRODUCT" category={form.category} catalog={catalog} rows={productRows} allRows={form.prices} errors={errors} onRowsChange={(rows) => setRows("PRODUCT", rows)} onCatalogAdd={(item) => setCatalog((prev) => [...prev, item])} />
              </TabsContent>
            </Tabs>
            <FieldError message={errors.prices} />
            <datalist id="price-units">
              {COMMON_UNITS.map((unit) => (
                <option key={unit} value={unit} />
              ))}
            </datalist>
          </Section>

          </div>

          <div className={step === 5 ? "space-y-6" : "hidden"}>
          <Section step={6} title="Photos" description="The cover photo is also the thumbnail in lists. Shown to customers on the vendor page.">
            <PhotoSection
              vendorId={mode === "edit" && vendorId ? vendorId : draftId}
              photos={form.photos}
              previews={previews}
              enabled={photosEnabled}
              error={errors.photos}
              onChange={(next) => setForm((prev) => ({ ...prev, ...next }))}
              onPreview={(id, url) => setPreviews((prev) => ({ ...prev, [id]: url }))}
            />
          </Section>

          </div>

          <div className={step === 6 ? "space-y-6" : "hidden"}>
          <Section step={7} title="Review and save" description="Check everything once, then save.">
            <div className="rounded-lg border bg-muted/30 p-4">
              <p className="mb-3 text-sm font-medium">{form.name.trim() || "No name"} · {form.category ? CATEGORY_META[form.category].label : "No category"}{form.area ? ` · ${AREA_META[form.area].label}` : ""}</p>
              <ul className="grid gap-2 text-sm sm:grid-cols-2">
                {summary.map((item) => (
                  <li key={item.label} className={cn("flex items-center gap-2", item.done ? "text-foreground" : "text-muted-foreground")}>
                    <CircleCheck className={cn("size-4", item.done ? "text-emerald-600" : "opacity-30")} />
                    {item.label}
                  </li>
                ))}
              </ul>
              {!canApprove && (
                <p className="mt-3 rounded-md bg-amber-500/10 p-2.5 text-xs text-amber-700 dark:text-amber-400">After saving, this vendor stays &quot;Pending approval&quot;. It appears on the public site once an admin approves it.</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="source">Where did this data come from</Label>
              <Input id="source" value={form.source} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set("source", e.target.value)} placeholder="market visit, reference, venue website..." />
            </div>
          </Section>

          {(canApprove || canVerify) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Admin controls</CardTitle>
                <CardDescription>Only staff who can approve or verify see this.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {canApprove && (
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <ToggleChips single options={VENDOR_STATUSES.map((value) => ({ value, label: VENDOR_STATUS_META[value].label }))} value={[form.status]} onChange={(next) => set("status", next[0] ?? "PENDING")} />
                    {form.status === "REJECTED" && (
                      <Input value={form.rejectionReason} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set("rejectionReason", e.target.value)} placeholder="Reason for rejecting" />
                    )}
                  </div>
                )}
                {canVerify && (
                  <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
                    <label className="flex items-center gap-2 text-sm">
                      <Switch checked={form.verified} onCheckedChange={(checked: boolean) => set("verified", checked)} />
                      Verified (checked in person)
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                      <Switch checked={form.plan === "FEATURED"} onCheckedChange={(checked: boolean) => set("plan", checked ? "FEATURED" : "FREE")} />
                      Featured
                    </label>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
          </div>
      </div>

      {(formError || errorCount > 0) && (
        <div ref={errorRef} className="mx-auto max-w-4xl scroll-mt-24">
          <Alert variant="destructive">
            <TriangleAlert />
            <AlertDescription className="space-y-1.5">
              <p className="font-medium">{formError || "Please fix the errors in the form."}</p>
              {errors.duplicateId && (
                <a href={`/dashboard/manage/vendors/${errors.duplicateId}`} target="_blank" rel="noopener noreferrer" className="inline-block text-sm font-medium underline underline-offset-2">
                  Open the existing vendor
                </a>
              )}
              {errorSummary.length > 0 && (
                <ul className="space-y-1 text-sm">
                  {errorSummary.map((item) => (
                    <li key={item.step}>
                      <button type="button" onClick={() => setStep(item.step)} className="text-left underline-offset-2 hover:underline">
                        <span className="font-medium">{stepLabel(item.step)}:</span> {item.message}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </AlertDescription>
          </Alert>
        </div>
      )}

      <div className="mx-auto max-w-4xl rounded-xl border bg-card p-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            {step > 0 ? (
              <Button type="button" variant="outline" onClick={() => setStep(step - 1)} disabled={pending}>
                <ArrowLeft className="size-4" /> Back
              </Button>
            ) : (
              <Button type="button" variant="ghost" onClick={() => router.push(listHref)} disabled={pending}>
                Cancel
              </Button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {mode === "edit" ? (
              step < LAST ? (
                <>
                  <Button type="button" variant="outline" disabled={pending} onClick={() => submit(false)}>
                    <Save className="size-4" /> Save &amp; close
                  </Button>
                  <Button type="button" disabled={pending} onClick={goNext}>
                    {pending && <Loader2 className="size-4 animate-spin" />}
                    Next <ArrowRight className="size-4" />
                  </Button>
                </>
              ) : (
                <Button type="submit" disabled={pending}>
                  {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                  Save &amp; close
                </Button>
              )
            ) : (
              <>
                {step === LAST && (
                  <Button type="button" variant="outline" disabled={pending} onClick={() => submit(true)}>
                    Save and add another
                  </Button>
                )}
                <Button type="submit" disabled={pending}>
                  {pending && <Loader2 className="size-4 animate-spin" />}
                  {step < LAST ? (
                    <>
                      Next <ArrowRight className="size-4" />
                    </>
                  ) : (
                    "Save vendor"
                  )}
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
