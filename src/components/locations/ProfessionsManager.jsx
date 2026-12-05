"use client";

import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  Star,
  Trash2,
  TriangleAlertIcon,
  Wrench,
  X,
} from "lucide-react";

import { createProfessionAction } from "@/actions/master/create-profession.action";
import { createProfessionServiceAction } from "@/actions/master/create-profession-service.action";
import { deleteProfessionAction } from "@/actions/master/delete-profession.action";
import { deleteProfessionServiceAction } from "@/actions/master/delete-profession-service.action";
import { updateProfessionAction } from "@/actions/master/update-profession.action";
import { updateProfessionServiceAction } from "@/actions/master/update-profession-service.action";
import { uploadCatalogImageAction } from "@/actions/master/upload-catalog-image.action";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useSmoothRemove } from "@/hooks/use-smooth-remove";
import { compressImage } from "@/lib/compress-image";

const PAGE_SIZE = 10;

/**
 * Add (no `profession` prop) or Edit (`profession` prop) a Profession's name.
 * Pass `open`/`onOpenChange` to control it externally (e.g. from a dropdown
 * menu item — nesting a Dialog trigger inside a menu item breaks the menu's
 * focus handling).
 */
function ProfessionDialog({ profession, trigger, open: controlledOpen, onOpenChange: setControlledOpen }) {
  const isEdit = !!profession;
  const isControlled = controlledOpen !== undefined;
  const [internalOpen, setInternalOpen] = useState(false);
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = isControlled ? setControlledOpen : setInternalOpen;
  const [name, setName] = useState(profession?.name ?? "");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSave() {
    startTransition(async () => {
      const result = isEdit
        ? await updateProfessionAction(profession.id, { name })
        : await createProfessionAction({ name });

      if (result.success) {
        setOpen(false);
        if (!isEdit) setName("");
        setError("");
        setTimeout(() => toast.success(result.message), 150);
      } else {
        setError(result.message);
      }
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setError("");
          setName(profession?.name ?? "");
        }
      }}
    >
      {!isControlled && (
        <DialogTrigger asChild>
          {trigger ?? (
            <Button type="button">
              <Plus className="h-4 w-4" />
              Add Profession
            </Button>
          )}
        </DialogTrigger>
      )}
      <DialogContent onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Profession" : "Add Profession"}</DialogTitle>
          <DialogDescription>
            {isEdit ? `Rename "${profession.name}".` : 'Add a new trade, e.g. "Electrician".'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-1.5">
          <Label htmlFor="profession-name">Profession Name</Label>
          <Input
            id="profession-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Electrician"
          />
        </div>

        {error && (
          <Alert variant="destructive">
            <TriangleAlertIcon />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)} className="w-full sm:w-auto">
            Cancel
          </Button>
          <Button type="button" onClick={handleSave} disabled={isPending || !name.trim()} className="w-full sm:w-auto">
            {isPending ? "Saving..." : isEdit ? "Save Changes" : "Add Profession"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Add (no `service` prop) or Edit (`service` prop) a catalog Service under a Profession. */
function ServiceDialog({ profession, service, trigger }) {
  const isEdit = !!service;
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(service?.name ?? "");
  const [description, setDescription] = useState(service?.description ?? "");
  const [price, setPrice] = useState(service?.price ? String(service.price) : "");
  const [isPrimary, setIsPrimary] = useState(service?.isPrimary ?? false);
  const [error, setError] = useState("");
  const [image, setImage] = useState(
    service?.image ? { preview: service.image, url: service.image, publicId: service.imagePublicId } : null
  );
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef(null);

  function reset() {
    setName(service?.name ?? "");
    setDescription(service?.description ?? "");
    setPrice(service?.price ? String(service.price) : "");
    setIsPrimary(service?.isPrimary ?? false);
    setError("");
    setImage(service?.image ? { preview: service.image, url: service.image, publicId: service.imagePublicId } : null);
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const preview = URL.createObjectURL(file);
    setImage({ preview, url: null, publicId: null });
    setIsUploadingImage(true);

    // Shrink to the 300KB upload limit in the browser first.
    const compressed = await compressImage(file, { maxSide: 1200 });
    const result = compressed
      ? await uploadCatalogImageAction(compressed)
      : { success: false, message: "This image couldn't be read. Please choose a JPG, PNG or WebP image." };
    setIsUploadingImage(false);

    if (result.success) {
      setImage({ preview, url: result.data.url, publicId: result.data.publicId });
    } else {
      toast.error(result.message);
      setImage(null);
    }
  }

  function handleSave() {
    startTransition(async () => {
      const payload = {
        name,
        description,
        price,
        isPrimary,
        image: image?.url || "",
        imagePublicId: image?.publicId || "",
      };
      const result = isEdit
        ? await updateProfessionServiceAction(service.id, payload)
        : await createProfessionServiceAction(profession.id, payload);

      if (result.success) {
        setOpen(false);
        reset();
        setTimeout(() => toast.success(result.message), 150);
      } else {
        setError(result.message);
      }
    });
  }

  const fieldId = service?.id ?? profession.id;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>
        {trigger ?? (
          <Button type="button" variant="outline" size="sm">
            <Plus className="h-4 w-4" />
            Add Service
          </Button>
        )}
      </DialogTrigger>
      <DialogContent onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Service" : "Add Service"}</DialogTitle>
          <DialogDescription>
            {isEdit ? `Update "${service.name}".` : `Add a new service under ${profession.name}.`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor={`service-name-${fieldId}`}>Service Name</Label>
            <Input
              id={`service-name-${fieldId}`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Fan Installation"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`service-desc-${fieldId}`}>Description (optional)</Label>
            <Textarea
              id={`service-desc-${fieldId}`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description of this service"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`service-price-${fieldId}`}>Price (optional)</Label>
            <Input
              id={`service-price-${fieldId}`}
              type="number"
              min="0"
              max="999999.99"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g. 499"
            />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id={`service-primary-${fieldId}`}
              checked={isPrimary}
              onCheckedChange={(checked) => setIsPrimary(checked === true)}
            />
            <Label htmlFor={`service-primary-${fieldId}`} className="font-normal">
              Mark as primary service for {profession.name}
            </Label>
          </div>

          <div className="space-y-1.5">
            <Label>Image (optional)</Label>
            {image?.preview ? (
              <div className="relative inline-block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.preview} alt="" className="size-20 rounded-lg object-cover ring-1 ring-foreground/10" />
                {isUploadingImage ? (
                  <span className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/40">
                    <Loader2 className="size-4 animate-spin text-white" />
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setImage(null)}
                    className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground"
                  >
                    <X className="size-3" />
                  </button>
                )}
              </div>
            ) : (
              <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                <ImagePlus className="h-4 w-4" />
                Choose Image
              </Button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        </div>

        {error && (
          <Alert variant="destructive">
            <TriangleAlertIcon />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)} className="w-full sm:w-auto">
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={isPending || isUploadingImage || !name.trim()}
            className="w-full sm:w-auto"
          >
            {isPending ? "Saving..." : isEdit ? "Save Changes" : "Add Service"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ProfessionsManager({ professions }) {
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null); // { type: "profession" | "service", id, name }
  const [editTarget, setEditTarget] = useState(null); // profession being edited, or null
  const { remove, isRemoved, fadeClass } = useSmoothRemove();

  // Deleted items vanish straight away (and come back if the server refuses).
  const visibleProfessions = professions
    .filter((profession) => !isRemoved(profession.id))
    .map((profession) => ({
      ...profession,
      professionServices: profession.professionServices.filter((service) => !isRemoved(service.id)),
    }));

  const pageCount = Math.max(1, Math.ceil(visibleProfessions.length / PAGE_SIZE));
  const pagedProfessions = visibleProfessions.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function handleDeleteConfirm() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    remove(
      target.id,
      () => (target.type === "profession" ? deleteProfessionAction(target.id) : deleteProfessionServiceAction(target.id)),
      {
        onSuccess: (result) => toast.success(result.message),
        onError: (result) => toast.error(result?.message || "Something went wrong."),
      }
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{visibleProfessions.length}</span> profession(s) total
        </p>
        <ProfessionDialog />
      </div>

      {visibleProfessions.length === 0 ? (
        <EmptyState
          icon={<Wrench className="size-5" />}
          title="No professions yet"
          description="Add the first profession to get started."
        />
      ) : (
        <div className="space-y-3">
          {pagedProfessions.map((profession) => (
            <div
              key={profession.id}
              className={cn(
                "space-y-4 rounded-xl border bg-card p-5 shadow-sm transition-all duration-200 hover:shadow-md",
                fadeClass(profession.id)
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    <Wrench className="size-4.5" />
                  </div>
                  <div className="space-y-0.5">
                    <h3 className="text-base font-semibold">{profession.name}</h3>
                    <p className="text-xs text-muted-foreground">
                      {profession.professionServices.length} service{profession.professionServices.length === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <ServiceDialog profession={profession} />

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button type="button" variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Open actions</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setEditTarget(profession)}>
                        <Pencil className="h-4 w-4" />
                        Edit Profession
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() => setDeleteTarget({ type: "profession", id: profession.id, name: profession.name })}
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete Profession
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              {profession.professionServices.length === 0 ? (
                <p className="text-sm text-muted-foreground">No services added yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {profession.professionServices.map((service) => (
                    <Badge
                      key={service.id}
                      variant="outline"
                      className={cn(
                        "gap-1.5 rounded-full py-1.5 pl-1.5 pr-2 font-normal transition-all duration-200",
                        service.isPrimary && "border-amber-500/30 bg-amber-500/5",
                        fadeClass(service.id)
                      )}
                    >
                      {service.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={service.image} alt="" className="size-5 rounded-full object-cover" />
                      ) : null}
                      {service.isPrimary ? <Star className="size-3 fill-current text-amber-500" /> : null}
                      {service.name}
                      {service.price ? (
                        <span className="text-muted-foreground">₹{Number(service.price)}</span>
                      ) : null}
                      <ServiceDialog
                        profession={profession}
                        service={service}
                        trigger={
                          <button
                            type="button"
                            className="ml-0.5 rounded-full p-0.5 text-muted-foreground hover:bg-foreground/10 hover:text-foreground"
                          >
                            <Pencil className="size-3" />
                            <span className="sr-only">Edit service</span>
                          </button>
                        }
                      />
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ type: "service", id: service.id, name: service.name })}
                        className="rounded-full p-0.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      >
                        <X className="size-3" />
                        <span className="sr-only">Delete service</span>
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {professions.length > PAGE_SIZE && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page <span className="font-medium text-foreground">{page}</span> of {pageCount}
          </p>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
              disabled={page === pageCount}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(next) => !next && setDeleteTarget(null)}
        title={deleteTarget?.type === "profession" ? "Delete this profession?" : "Delete this service?"}
        description={
          deleteTarget
            ? `"${deleteTarget.name}" will be permanently removed. This can't be undone.`
            : undefined
        }
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={handleDeleteConfirm}
      />

      {editTarget && (
        <ProfessionDialog
          key={editTarget.id}
          profession={editTarget}
          open={!!editTarget}
          onOpenChange={(next) => !next && setEditTarget(null)}
        />
      )}
    </div>
  );
}
