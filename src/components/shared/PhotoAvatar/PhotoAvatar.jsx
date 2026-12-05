"use client";

import { useState } from "react";

import { cloudinaryImage } from "@/lib/cloudinary-url";
import { cn, getInitials } from "@/lib/utils";

/**
 * PhotoAvatar — a round profile photo that shows up as early as possible.
 *
 * Unlike the Radix <AvatarImage>, which only starts loading the picture after
 * the page has hydrated, this renders a plain <img> straight into the server
 * HTML, so the browser can fetch it immediately (set `priority` for the one
 * above the fold: it's then eager + high fetch-priority, which is what makes
 * it count for LCP). The person's initials sit underneath as the placeholder
 * and as the fallback when there's no photo or it fails to load.
 *
 * @param {string} [src] - photo URL (Cloudinary URLs are served as a small face-centred square)
 * @param {string} [name] - used for the initials and the alt text
 * @param {string} [className] - size/shape of the circle, e.g. "size-12" (default) — also `ring-*` etc.
 * @param {string} [initialsClassName] - text size of the initials
 * @param {boolean} [priority] - eager + fetchPriority high (above-the-fold photo)
 * @param {number} [pixels=512] - intrinsic size hint for the image (layout, not display size)
 */
export function PhotoAvatar({ src, name, className = "size-12", initialsClassName, priority = false, pixels = 512 }) {
  const [failed, setFailed] = useState(false);
  const showPhoto = Boolean(src) && !failed;

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary align-middle",
        className
      )}
    >
      <span
        aria-hidden={showPhoto}
        className={cn("font-bold text-foreground select-none", initialsClassName ?? "text-sm")}
      >
        {getInitials(name)}
      </span>
      {showPhoto && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={cloudinaryImage(src, "avatar")}
          alt={name ? `${name}'s photo` : ""}
          width={pixels}
          height={pixels}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding={priority ? "sync" : "async"}
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full rounded-full object-cover"
        />
      )}
    </span>
  );
}
