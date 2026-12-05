"use client";

import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { Camera, Loader2 } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { updateUserAvatarAction } from "@/actions/user/update-user-avatar.action";
import { cn, getInitials } from "@/lib/utils";
import { compressImage } from "@/lib/compress-image";
import { useT } from "@/components/i18n/LanguageProvider";

/**
 * AvatarUpload
 *
 * An Avatar with a small camera badge that opens a file picker and uploads
 * straight to Cloudinary via a Server Action — no separate "save" step.
 *
 * @param {string} userId - the User whose avatar this is (not the Employee/Professional id)
 * @param {string} revalidatePath - page to revalidate after a successful upload
 * @param {string} name - for the fallback initials + alt text
 * @param {string} [avatarUrl] - current photo, if any
 * @param {string} [size] - Avatar size class, e.g. "size-14"
 */
export function AvatarUpload({ userId, revalidatePath, name, avatarUrl, size = "size-14" }) {
  const [preview, setPreview] = useState(avatarUrl ?? null);
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef(null);
  const t = useT();

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow re-selecting the same file later
    if (!file) return;

    const localPreviewUrl = URL.createObjectURL(file);
    setPreview(localPreviewUrl);

    startTransition(async () => {
      // Shrink phone photos first — faster on mobile data and well under the
      // host's 4.5MB request limit. An avatar never needs more than 800px.
      const compressed = await compressImage(file, { maxSide: 800 });
      if (!compressed) {
        URL.revokeObjectURL(localPreviewUrl);
        toast.error("This photo couldn't be read. Please choose a JPG, PNG or WebP photo.");
        setPreview(avatarUrl ?? null);
        return;
      }
      const result = await updateUserAvatarAction(userId, revalidatePath, compressed);
      URL.revokeObjectURL(localPreviewUrl);

      if (result.success) {
        toast.success(result.message);
        setPreview(result.data.avatarUrl);
      } else {
        toast.error(result.message);
        setPreview(avatarUrl ?? null);
      }
    });
  }

  return (
    <div className="relative inline-block">
      <Avatar className={size}>
        {preview ? <AvatarImage src={preview} alt={name} /> : null}
        <AvatarFallback>{getInitials(name)}</AvatarFallback>
      </Avatar>

      <button
        type="button"
        disabled={isPending}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "absolute -right-1 -bottom-1 flex size-7 items-center justify-center rounded-full shadow-sm",
          "bg-primary text-primary-foreground ring-2 ring-background transition-opacity hover:opacity-90 disabled:opacity-70"
        )}
      >
        {isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Camera className="size-3.5" />}
        <span className="sr-only">{t("form.changePhoto")}</span>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
