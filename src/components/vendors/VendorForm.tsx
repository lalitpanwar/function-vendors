"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Category } from "@prisma/client";
import { CircleCheck, Loader2, TriangleAlert } from "lucide-react";
import { toast } from "sonner";

import { createVendorAction, updateVendorAction } from "@/actions/vendor/vendor.actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { COMMON_UNITS, AREA_META, AREAS, CATEGORIES, CATEGORY_META, FUNCTIONS, FUNCTION_META, VENDOR_STATUSES, VENDOR_STATUS_META } from "@/lib/taxonomy";
import { getCategoryFields } from "@/lib/vendor-fields";
import { CategoryDetails } from "./CategoryDetails";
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
const functionOptions = FUNCTIONS.map((value) => ({ value, label: FUNCTION_META[value].label }));

function Section({ step, title, description, children }: { step: number; title: string; description?: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2.5 text-base">
          <span className="flex size-6 items-center justify-center rounded-full bg-logo text-xs font-semibold text-white">{step}</span>
          {title}
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-5">{children}</CardContent>
    </Card>
  );
}

/** 25 chars, lowercase letters and digits: same shape as a cuid, so it can become the vendor id. */
function newDraftId() {
  const bytes = crypto.getRandomValues(new Uint8Array(25));
  return Array.from(bytes, (b) => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("");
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
  const topRef = useRef<HTMLDivElement>(null);
  const addAnother = useRef(false);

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
    if (hadData) toast.info("Category badli: is category ke hisaab se details aur rates dobara bharo.");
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
      serviceArea: form.serviceArea,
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

  function submit(another: boolean) {
    addAnother.current = another;
    setFormError("");
    startTransition(async () => {
      const result = mode === "edit" && vendorId ? await updateVendorAction(vendorId, payload()) : await createVendorAction(payload());
      if (result.success) {
        toast.success(result.message);
        if (mode === "create" && another) {
          setForm({ ...emptyVendorForm, status: canApprove ? "APPROVED" : "PENDING", category: form.category, area: form.area });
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
      topRef.current?.scrollIntoView({ behavior: "smooth" });
    });
  }

  const errorCount = Object.keys(errors).length;
  const summary = useMemo(
    () => [
      { label: "Naam, category", done: Boolean(form.name.trim() && form.category) },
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
        submit(false);
      }}
      className="space-y-6"
    >
      <div ref={topRef} className="scroll-mt-20" />

      {(formError || errorCount > 0) && (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertDescription>
            {formError || "Form me galti hai."}
            {errorCount > 0 && <span className="block text-xs opacity-80">{errorCount} jagah dhyan do: red message wale fields theek karo.</span>}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 space-y-6">
          <Section step={1} title="Vendor kaun hai?" description="Naam aur kaam ki category.">
            <div className="space-y-1.5">
              <Label htmlFor="name">
                Vendor / dukaan ka naam <span className="text-destructive">*</span>
              </Label>
              <Input id="name" value={form.name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set("name", e.target.value)} placeholder="jaise: Sharma Tent House" autoComplete="off" aria-invalid={Boolean(errors.name)} />
              <FieldError message={errors.name} />
            </div>

            <div className="space-y-2">
              <Label>
                Category <span className="text-destructive">*</span>
              </Label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4" role="radiogroup" aria-label="Category">
                {CATEGORIES.map((value) => {
                  const selected = form.category === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => changeCategory(value)}
                      className={cn(
                        "rounded-lg border px-3 py-2 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                        selected ? "border-logo bg-logo/10" : "hover:bg-muted",
                      )}
                    >
                      <span className={cn("block text-sm font-medium", selected && "text-logo")}>{CATEGORY_META[value].label}</span>
                      <span className="block text-xs text-muted-foreground">{CATEGORY_META[value].hi}</span>
                    </button>
                  );
                })}
              </div>
              <FieldError message={errors.category} />
            </div>
          </Section>

          <Section step={2} title="Phone aur jagah" description="Customer isi number pe call ya WhatsApp karega.">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="phone">
                  Mobile number <span className="text-destructive">*</span>
                </Label>
                <Input id="phone" type="tel" inputMode="numeric" value={form.phone} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set("phone", e.target.value)} placeholder="10 digit number" autoComplete="off" aria-invalid={Boolean(errors.phone)} />
                <FieldError message={errors.phone} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="whatsapp">WhatsApp number</Label>
                <Input id="whatsapp" type="tel" inputMode="numeric" value={form.sameWhatsapp ? form.phone : form.whatsapp} disabled={form.sameWhatsapp} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set("whatsapp", e.target.value)} aria-invalid={Boolean(errors.whatsapp)} />
                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Checkbox checked={form.sameWhatsapp} onCheckedChange={(checked: boolean) => set("sameWhatsapp", checked === true)} />
                  Phone wala hi WhatsApp hai
                </label>
                <FieldError message={errors.whatsapp} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>
                Dukaan / office kis area me hai <span className="text-destructive">*</span>
              </Label>
              <ToggleChips single options={areaOptions} value={form.area ? [form.area] : []} onChange={(next) => set("area", next[0] ?? "")} />
              <FieldError message={errors.area} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="address">Pura pata (optional)</Label>
              <Input id="address" value={form.address} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set("address", e.target.value)} placeholder="gali, landmark" aria-invalid={Boolean(errors.address)} />
              <FieldError message={errors.address} />
            </div>

            <div className="space-y-2">
              <Label>Kin areas me service dete hain</Label>
              <ToggleChips options={areaOptions} value={form.serviceArea} onChange={(next) => set("serviceArea", next)} />
            </div>
          </Section>

          <Section step={3} title="Kis function ke liye" description="Shaadi, jagran, bhandara... jo bhi ye vendor karta hai.">
            <ToggleChips options={functionOptions} value={form.functions} onChange={(next) => set("functions", next)} />
            <FieldError message={errors.functions} />
          </Section>

          {hasDetails && (
            <Section step={4} title={`${form.category ? CATEGORY_META[form.category].label : ""} ki details`} description="Jo pata ho wahi bharo. Baaki khali chhod do.">
              <CategoryDetails category={form.category} value={form.details} onChange={(next) => set("details", next)} errors={errors} />
            </Section>
          )}

          <Section step={hasDetails ? 5 : 4} title="Services aur products ke rate" description="Is category ki list me se chuno, phir rate daalo. Jo list me nahi, wo apne se jod sakte ho.">
            <PriceSection kind="SERVICE" category={form.category} catalog={catalog} rows={serviceRows} allRows={form.prices} errors={errors} onRowsChange={(rows) => setRows("SERVICE", rows)} onCatalogAdd={(item) => setCatalog((prev) => [...prev, item])} />
            <div className="border-t" />
            <PriceSection kind="PRODUCT" category={form.category} catalog={catalog} rows={productRows} allRows={form.prices} errors={errors} onRowsChange={(rows) => setRows("PRODUCT", rows)} onCatalogAdd={(item) => setCatalog((prev) => [...prev, item])} />
            <FieldError message={errors.prices} />
            <datalist id="price-units">
              {COMMON_UNITS.map((unit) => (
                <option key={unit} value={unit} />
              ))}
            </datalist>
          </Section>

          <Section step={hasDetails ? 6 : 5} title="Photos" description="Profile photo aur gallery. Customer ko vendor page par dikhegi.">
            <PhotoSection
              vendorId={mode === "edit" && vendorId ? vendorId : draftId}
              photos={form.photos}
              profilePhoto={form.profilePhoto}
              previews={previews}
              enabled={photosEnabled}
              error={errors.photos}
              onChange={(next) => setForm((prev) => ({ ...prev, ...next }))}
              onPreview={(id, url) => setPreviews((prev) => ({ ...prev, [id]: url }))}
            />
          </Section>

          <Section step={hasDetails ? 7 : 6} title="Aur jaankari" description="Optional.">
            <div className="space-y-1.5">
              <Label htmlFor="description">Vendor ke baare me</Label>
              <Textarea id="description" rows={3} value={form.description} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => set("description", e.target.value)} placeholder="2-3 line: kya khaas hai, kitne saal se kaam kar rahe hain" />
              <FieldError message={errors.description} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="source">Ye data kahan se aaya</Label>
              <Input id="source" value={form.source} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set("source", e.target.value)} placeholder="market visit, reference, venue website..." />
            </div>
          </Section>

          {(canApprove || canVerify) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Admin controls</CardTitle>
                <CardDescription>Ye sirf approve/verify karne wale staff ko dikhta hai.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {canApprove && (
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <ToggleChips single options={VENDOR_STATUSES.map((value) => ({ value, label: VENDOR_STATUS_META[value].label }))} value={[form.status]} onChange={(next) => set("status", next[0] ?? "PENDING")} />
                    {form.status === "REJECTED" && (
                      <Input value={form.rejectionReason} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set("rejectionReason", e.target.value)} placeholder="Reject karne ki wajah" />
                    )}
                  </div>
                )}
                {canVerify && (
                  <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
                    <label className="flex items-center gap-2 text-sm">
                      <Switch checked={form.verified} onCheckedChange={(checked: boolean) => set("verified", checked)} />
                      Verified (khud jaanch liya)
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

        <aside className="hidden lg:block">
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle className="text-base">{form.name.trim() || "Naya vendor"}</CardTitle>
              <CardDescription>
                {form.category ? CATEGORY_META[form.category].label : "Category chuno"}
                {form.area ? ` · ${AREA_META[form.area].label}` : ""}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm">
                {summary.map((item) => (
                  <li key={item.label} className={cn("flex items-center gap-2", item.done ? "text-foreground" : "text-muted-foreground")}>
                    <CircleCheck className={cn("size-4", item.done ? "text-emerald-600" : "opacity-30")} />
                    {item.label}
                  </li>
                ))}
              </ul>
              {!canApprove && mode === "create" && (
                <p className="rounded-md bg-amber-500/10 p-2.5 text-xs text-amber-700 dark:text-amber-400">Save karne par vendor &quot;Pending&quot; rahega. Admin approve karega tab public site pe aayega.</p>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>

      <div className="sticky bottom-0 z-30 -mx-4 flex flex-wrap items-center justify-end gap-2 border-t bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <Button type="button" variant="ghost" onClick={() => router.push(listHref)} disabled={pending}>
          Cancel
        </Button>
        {mode === "create" && (
          <Button type="button" variant="outline" disabled={pending} onClick={() => submit(true)}>
            Save aur naya add karo
          </Button>
        )}
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="size-4 animate-spin" />}
          {mode === "edit" ? "Save karo" : "Vendor save karo"}
        </Button>
      </div>
    </form>
  );
}
