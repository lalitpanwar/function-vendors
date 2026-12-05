"use client";

import { useRef, useState, useTransition } from "react";
import { Eye, EyeOff, ImageUp, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  addGalleryPhotoAction,
  addOwnGalleryPhotoAction,
  removeGalleryPhotoAction,
  removeOwnGalleryPhotoAction,
  setGalleryPhotoVisibilityAction,
} from "@/actions/professional/gallery.action";
import { useT } from "@/components/i18n/LanguageProvider";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import {
  GALLERY_ALLOWED_EXTENSIONS,
  GALLERY_ALLOWED_TYPES,
  GALLERY_MAX_ORIGINAL_BYTES,
  GALLERY_MAX_PHOTOS,
  GALLERY_MIN_SIDE,
  GALLERY_TOTAL_BYTES,
  IMAGE_MAX_BYTES,
  IMAGE_MIN_BYTES,
  formatBytes,
} from "@/data/gallery";
import { useSmoothRemove } from "@/hooks/use-smooth-remove";
import { cloudinaryImage } from "@/lib/cloudinary-url";
import { compressImage, readImageSize } from "@/lib/compress-image";
import { cn } from "@/lib/utils";
import { ShimmerImage } from "@/components/shared/ShimmerImage";

const MAX_ORIGINAL_MB = Math.round(GALLERY_MAX_ORIGINAL_BYTES / (1024 * 1024));

function extensionOf(name) {
  return name.split(".").pop()?.toLowerCase() ?? "";
}

/**
 * Add / remove "photos of work". Used on the professional's own profile
 * (`mode="own"`, Hindi by default) and on the staff professional page
 * (`mode="staff"`, which can also hide a photo from the public profile).
 *
 * Upload: drag & drop or click. Only real JPG/PNG/WebP photos, not too heavy
 * and not too small; each is resized in the browser before it's sent.
 * Thumbnails are small square Cloudinary crops, so photos of any shape
 * (tall, wide, panorama) look tidy in the grid.
 */
export function GalleryManager({ professionalId, items, mode = "own" }) {
  const t = useT();
  const inputRef = useRef(null);
  const [progress, setProgress] = useState(null); // { done, total }
  const [dragging, setDragging] = useState(false);
  const [removeTarget, setRemoveTarget] = useState(null);
  // Photos uploaded in this session, shown straight away — the page's fresh
  // data can take a few seconds to arrive after a slow upload.
  const [justAdded, setJustAdded] = useState([]);
  const [isPending, startTransition] = useTransition();
  const { remove, isRemoved, fadeClass } = useSmoothRemove();

  const isStaff = mode === "staff";
  const serverIds = new Set(items.map((item) => item.id));
  const visibleItems = [...items, ...justAdded.filter((item) => !serverIds.has(item.id))].filter(
    (item) => !isRemoved(item.id)
  );
  // Older photos without a recorded size count as the 300KB maximum.
  const usedBytes = visibleItems.reduce((sum, item) => sum + (item.bytes ?? IMAGE_MAX_BYTES), 0);
  const freeBytes = Math.max(0, GALLERY_TOTAL_BYTES - usedBytes);
  const storageFull = freeBytes < IMAGE_MIN_BYTES;
  const remaining = GALLERY_MAX_PHOTOS - visibleItems.length;
  const uploading = progress !== null;
  const canUpload = !uploading && remaining > 0 && !storageFull;

  /** Reasons a file is refused before upload, or null if it's fine. */
  async function checkFile(file) {
    const name = file.name;
    if (!GALLERY_ALLOWED_TYPES.includes(file.type) || !GALLERY_ALLOWED_EXTENSIONS.includes(extensionOf(name))) {
      return t("gallery.badType", { name });
    }
    if (file.size > GALLERY_MAX_ORIGINAL_BYTES) {
      return t("gallery.tooHeavy", { name, mb: MAX_ORIGINAL_MB });
    }
    const size = await readImageSize(file);
    if (!size) return t("gallery.notImage", { name });
    if (Math.max(size.width, size.height) < GALLERY_MIN_SIDE) {
      return t("gallery.tooSmall", { name, min: GALLERY_MIN_SIDE });
    }
    return null;
  }

  async function handleFiles(fileList) {
    if (!canUpload) return;
    const picked = [...(fileList ?? [])];
    if (picked.length === 0) return;

    // Validate first so a bad file never starts an upload.
    const accepted = [];
    for (const file of picked) {
      const problem = await checkFile(file);
      if (problem) toast.error(problem);
      else accepted.push(file);
    }
    if (accepted.length > remaining) {
      toast.warning(t("gallery.skipped", { count: remaining }));
    }
    const files = accepted.slice(0, remaining);
    if (inputRef.current) inputRef.current.value = "";
    if (files.length === 0) return;

    setProgress({ done: 0, total: files.length });
    let added = 0;
    let free = freeBytes;
    // One at a time: small requests and steady progress on slow mobile data.
    for (const [index, file] of files.entries()) {
      // Shrunk in the browser to at most 300KB, whatever was picked.
      const compressed = await compressImage(file);
      if (!compressed || compressed.size > IMAGE_MAX_BYTES || compressed.size < IMAGE_MIN_BYTES) {
        toast.error(t("gallery.compressFail", { name: file.name }));
      } else if (compressed.size > free) {
        toast.error(t("gallery.storageSkipped", { name: file.name, left: formatBytes(free) }));
      } else {
        const formData = new FormData();
        formData.append("file", compressed);
        const result = isStaff
          ? await addGalleryPhotoAction(professionalId, formData)
          : await addOwnGalleryPhotoAction(professionalId, formData);
        if (result?.success) {
          added += 1;
          free -= result.data?.bytes ?? compressed.size;
          if (result.data?.id) setJustAdded((prev) => [...prev, result.data]);
        }
        else toast.error(result?.message || t("gallery.failed"));
      }
      setProgress({ done: index + 1, total: files.length });
    }
    setProgress(null);
    if (added > 0) toast.success(t("gallery.added"));
  }

  function handleRemove() {
    const item = removeTarget;
    setRemoveTarget(null);
    remove(
      item.id,
      () => (isStaff ? removeGalleryPhotoAction(professionalId, item.id) : removeOwnGalleryPhotoAction(professionalId, item.id)),
      {
        onSuccess: () => toast.success(t("gallery.removed")),
        onError: (result) => toast.error(result?.message || t("gallery.failed")),
      }
    );
  }

  function toggleVisibility(item) {
    startTransition(async () => {
      const result = await setGalleryPhotoVisibilityAction(professionalId, item.id, !item.isActive);
      if (result?.success) toast.success(result.message);
      else toast.error(result?.message);
    });
  }

  function onDragOver(event) {
    event.preventDefault();
    if (canUpload) setDragging(true);
  }

  function onDrop(event) {
    event.preventDefault();
    setDragging(false);
    handleFiles(event.dataTransfer?.files);
  }

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept={GALLERY_ALLOWED_EXTENSIONS.map((ext) => `.${ext}`).join(",") + "," + GALLERY_ALLOWED_TYPES.join(",")}
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {/* Drop zone — also the click target. */}
      <button
        type="button"
        onClick={() => canUpload && inputRef.current?.click()}
        onDragOver={onDragOver}
        onDragEnter={onDragOver}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        disabled={!canUpload}
        className={cn(
          "flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors",
          dragging ? "border-primary bg-primary/10" : "border-border bg-muted/30 hover:border-primary/60 hover:bg-primary/5",
          !canUpload && "cursor-not-allowed opacity-60 hover:border-border hover:bg-muted/30"
        )}
      >
        <span
          className={cn(
            "flex size-12 items-center justify-center rounded-full",
            dragging ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
          )}
        >
          {uploading ? <Loader2 className="size-6 animate-spin" /> : <ImageUp className="size-6" />}
        </span>
        <span className="text-sm font-semibold text-foreground">
          {uploading
            ? t("gallery.uploading", progress)
            : storageFull
              ? t("gallery.storageFull", { total: formatBytes(GALLERY_TOTAL_BYTES) })
              : remaining <= 0
              ? t("gallery.full", { max: GALLERY_MAX_PHOTOS })
              : dragging
                ? t("gallery.dropActive")
                : t("gallery.dropTitle")}
        </span>
        {canUpload && !dragging && <span className="text-xs text-muted-foreground">{t("gallery.dropOr")}</span>}
        <span className="text-[11px] text-muted-foreground">
          {t("gallery.rules", { mb: MAX_ORIGINAL_MB, max: formatBytes(IMAGE_MAX_BYTES), min: GALLERY_MIN_SIDE })}
        </span>
      </button>

      {/* Storage meter — the real limit is 5MB in total. */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm text-muted-foreground">
          <span>{t("gallery.count", { count: visibleItems.length, max: GALLERY_MAX_PHOTOS })}</span>
          <span className={cn(storageFull && "font-medium text-destructive")}>
            {t("gallery.storage", { used: formatBytes(usedBytes), total: formatBytes(GALLERY_TOTAL_BYTES) })}
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              usedBytes / GALLERY_TOTAL_BYTES > 0.9 ? "bg-destructive" : "bg-primary"
            )}
            style={{ width: `${Math.min(100, (usedBytes / GALLERY_TOTAL_BYTES) * 100)}%` }}
          />
        </div>
      </div>

      {(visibleItems.length > 0 || uploading) && (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {visibleItems.map((item) => (
            <li
              key={item.id}
              className={cn(
                "group relative aspect-square overflow-hidden rounded-lg bg-muted ring-1 ring-foreground/10 transition-all duration-200",
                fadeClass(item.id)
              )}
            >
              <ShimmerImage
                src={cloudinaryImage(item.fileUrl, "thumb")}
                alt={item.title || ""}
                width={320}
                height={320}
                className={cn("size-full", !item.isActive && "opacity-40 grayscale")}
                imgClassName="object-cover"
              />
              {!item.isActive && (
                <span className="absolute top-1.5 left-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[11px] font-medium text-white">
                  {t("gallery.hidden")}
                </span>
              )}
              <div className="absolute top-1.5 right-1.5 flex gap-1">
                {isStaff && (
                  <button
                    type="button"
                    onClick={() => toggleVisibility(item)}
                    disabled={isPending}
                    title={item.isActive ? t("gallery.hide") : t("gallery.show")}
                    aria-label={item.isActive ? t("gallery.hide") : t("gallery.show")}
                    className="flex size-7 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                  >
                    {item.isActive ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setRemoveTarget(item)}
                  title={t("gallery.remove")}
                  aria-label={t("gallery.remove")}
                  className="flex size-7 items-center justify-center rounded-full bg-black/60 text-white hover:bg-red-600"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </li>
          ))}
          {uploading &&
            Array.from({ length: progress.total - progress.done }).map((_, i) => (
              <li key={`pending-${i}`} className="flex aspect-square items-center justify-center rounded-lg bg-muted">
                <Loader2 className="size-5 animate-spin text-muted-foreground" />
              </li>
            ))}
        </ul>
      )}

      {!isStaff && <p className="text-xs text-muted-foreground">{t("gallery.tip")}</p>}

      <ConfirmDialog
        open={!!removeTarget}
        onOpenChange={(open) => !open && setRemoveTarget(null)}
        title={t("gallery.removeConfirm")}
        description={t("gallery.removeBody")}
        confirmLabel={t("gallery.remove")}
        cancelLabel={t("common.cancel")}
        onConfirm={handleRemove}
      />
    </div>
  );
}
