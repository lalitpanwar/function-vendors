"use client";

import { useRef, useState } from "react";
import { Camera, ImagePlus, Loader2, Star, X } from "lucide-react";
import { toast } from "sonner";

import { signVendorPhotoUploadAction } from "@/actions/vendor/photo.actions";
import { Button } from "@/components/ui/button";
import { compressImage } from "@/lib/compress-image";
import { IMAGE_ALLOWED_TYPES, IMAGE_MAX_ORIGINAL_BYTES } from "@/data/image-limits";
import { cn } from "@/lib/utils";

const MAX_PHOTOS = 8;

type Props = {
  /** Folder owner: the saved vendor id, or the draft id of a new vendor. */
  vendorId: string;
  photos: string[];
  profilePhoto: string | null;
  /** public_id -> URL to show (server built for saved ones, Cloudinary reply for new ones). */
  previews: Record<string, string>;
  enabled: boolean;
  error?: string;
  onChange: (next: { photos: string[]; profilePhoto: string | null }) => void;
  onPreview: (publicId: string, url: string) => void;
};

/** Same picture => same key (SHA-256 of the original bytes), so a duplicate is recognised even after a reload. */
async function fileKeyOf(file: File) {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return Array.from(new Uint8Array(digest).slice(0, 12), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Compress in the browser, then upload straight to Cloudinary with a server-made signature. */
async function uploadOne(file: File, vendorId: string, known: Set<string>): Promise<{ publicId: string; url: string } | { error: string } | { duplicate: true }> {
  if (!IMAGE_ALLOWED_TYPES.includes(file.type)) return { error: "Only JPG, PNG or WebP photos are allowed." };
  if (file.size > IMAGE_MAX_ORIGINAL_BYTES) return { error: "Photo is larger than 5 MB." };

  const key = await fileKeyOf(file);
  const signed = await signVendorPhotoUploadAction(vendorId, key);
  if (!signed.success) return { error: signed.message };
  const { cloudName, apiKey, folder, publicId, timestamp, signature } = signed.data;
  // Already in this vendor's photos (gallery or profile): do not upload it twice.
  if (known.has(`${folder}/${publicId}`)) return { duplicate: true };

  const compressed = await compressImage(file, { maxSide: 1600 });
  if (!compressed) return { error: "This photo could not be read." };

  const body = new FormData();
  body.append("file", compressed);
  body.append("api_key", apiKey);
  body.append("timestamp", String(timestamp));
  body.append("folder", folder);
  body.append("public_id", publicId);
  body.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: "POST", body });
  const json = (await res.json().catch(() => ({}))) as { public_id?: string; secure_url?: string; error?: { message?: string } };
  if (!res.ok || !json.public_id || !json.secure_url) return { error: json.error?.message ? `Upload failed: ${json.error.message}` : "Upload failed. Please try again." };
  return { publicId: json.public_id, url: json.secure_url };
}

export function PhotoSection({ vendorId, photos, profilePhoto, previews, enabled, error, onChange, onPreview }: Props) {
  const [busy, setBusy] = useState<"profile" | "gallery" | null>(null);
  const profileInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);

  async function addProfile(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setBusy("profile");
    const result = await uploadOne(file, vendorId, new Set(profilePhoto ? [profilePhoto] : []));
    setBusy(null);
    if ("duplicate" in result) return void toast.info("This is already the profile photo.");
    if ("error" in result) return void toast.error(result.error);
    onPreview(result.publicId, result.url);
    onChange({ photos, profilePhoto: result.publicId });
  }

  async function addGallery(files: FileList | null) {
    const list = Array.from(files ?? []).slice(0, MAX_PHOTOS - photos.length);
    if (!list.length) return;
    setBusy("gallery");
    const added: string[] = [];
    const known = new Set(photos);
    let skipped = 0;
    for (const file of list) {
      const result = await uploadOne(file, vendorId, known);
      if ("duplicate" in result) {
        skipped++;
        continue;
      }
      if ("error" in result) {
        toast.error(`${file.name}: ${result.error}`);
        continue;
      }
      onPreview(result.publicId, result.url);
      added.push(result.publicId);
      known.add(result.publicId);
    }
    setBusy(null);
    if (skipped) toast.info(skipped === 1 ? "1 photo was already in the gallery and was skipped." : `${skipped} photos were already in the gallery and were skipped.`);
    if (added.length) onChange({ photos: [...photos, ...added], profilePhoto });
  }

  const removePhoto = (id: string) => onChange({ photos: photos.filter((p) => p !== id), profilePhoto });
  const makeFirst = (id: string) => onChange({ photos: [id, ...photos.filter((p) => p !== id)], profilePhoto });

  if (!enabled) {
    return (
      <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
        Photo upload is not set up. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET to <code>.env</code>, then restart the server.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-sm font-medium">Profile photo</p>
        <div className="flex items-center gap-4">
          <div className="flex size-24 items-center justify-center overflow-hidden rounded-full border bg-muted">
            {profilePhoto && previews[profilePhoto] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previews[profilePhoto]} alt="Profile" className="size-full object-cover" />
            ) : (
              <Camera className="size-7 text-muted-foreground" />
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" disabled={busy !== null} onClick={() => profileInput.current?.click()}>
              {busy === "profile" ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />}
              {profilePhoto ? "Change" : "Choose photo"}
            </Button>
            {profilePhoto && (
              <Button type="button" variant="ghost" size="sm" onClick={() => onChange({ photos, profilePhoto: null })}>
                Remove
              </Button>
            )}
          </div>
          <input ref={profileInput} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { void addProfile(e.target.files); e.target.value = ""; }} />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">
            Gallery <span className="text-muted-foreground">({photos.length}/{MAX_PHOTOS})</span>
          </p>
          <Button type="button" variant="outline" size="sm" disabled={busy !== null || photos.length >= MAX_PHOTOS} onClick={() => galleryInput.current?.click()}>
            {busy === "gallery" ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
            Add photos
          </Button>
          <input ref={galleryInput} type="file" multiple accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { void addGallery(e.target.files); e.target.value = ""; }} />
        </div>

        {photos.length === 0 ? (
          <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">No photos yet. Add photos of the work, venue or items (max {MAX_PHOTOS}, up to 5 MB each).</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {photos.map((id, index) => (
              <li key={id} className={cn("group relative aspect-square overflow-hidden rounded-md border bg-muted", index === 0 && "ring-2 ring-logo")}>
                {previews[id] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={previews[id]} alt="" className="size-full object-cover" />
                )}
                {index === 0 && <span className="absolute left-1 top-1 rounded bg-logo px-1.5 py-0.5 text-[10px] font-medium text-white">Cover</span>}
                <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-gradient-to-t from-black/60 p-1">
                  {index !== 0 ? (
                    <button type="button" onClick={() => makeFirst(id)} className="flex items-center gap-1 rounded bg-white/90 px-1.5 py-0.5 text-[11px]">
                      <Star className="size-3" /> Make cover
                    </button>
                  ) : <span />}
                  <button type="button" aria-label="Remove photo" onClick={() => removePhoto(id)} className="rounded bg-white/90 p-0.5">
                    <X className="size-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>
    </div>
  );
}
