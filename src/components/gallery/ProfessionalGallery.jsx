"use client";

import { useState } from "react";
import { Images } from "lucide-react";

import { GALLERY_PREVIEW_COUNT } from "@/data/gallery";
import { cloudinaryImage } from "@/lib/cloudinary-url";
import { cn } from "@/lib/utils";
import { GalleryLightbox } from "./GalleryLightbox";
import { ShimmerImage } from "@/components/shared/ShimmerImage";

const BIG_TILE = "c_fill,g_auto,w_640,h_640,q_auto,f_auto";

function Tile({ item, index, big, extra, onOpen, name }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(index)}
      className={cn(
        "group relative overflow-hidden rounded-xl bg-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none",
        big ? "col-span-2 row-span-2" : "aspect-square"
      )}
      aria-label={extra ? `View all photos (${extra} more)` : `Open photo ${index + 1}`}
    >
      <ShimmerImage
        src={cloudinaryImage(item.fileUrl, big ? BIG_TILE : "thumb")}
        alt={item.title || `Work by ${name}`}
        // The first (big) photo is above the fold on desktop — load it eagerly.
        loading={index === 0 ? "eager" : "lazy"}
        width={big ? 640 : 320}
        height={big ? 640 : 320}
        className="size-full"
        imgClassName="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
      {extra > 0 && (
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 bg-black/55 text-white">
          <span className="text-lg font-semibold">+{extra}</span>
          <span className="text-xs font-medium">View more</span>
        </span>
      )}
    </button>
  );
}

/**
 * Public profile gallery: the first 5 photos as small Cloudinary thumbnails
 * (one big + four small), the rest behind "View more" in a full-screen
 * viewer that only loads big images once opened.
 */
export function ProfessionalGallery({ items, name }) {
  const [openIndex, setOpenIndex] = useState(null);
  if (!items?.length) return null;

  const preview = items.slice(0, GALLERY_PREVIEW_COUNT);
  const hidden = items.length - preview.length;
  const mosaic = preview.length === GALLERY_PREVIEW_COUNT;

  return (
    <div className="space-y-3">
      <div
        className={cn(
          "grid gap-2",
          mosaic ? "grid-cols-4" : preview.length === 1 ? "grid-cols-2" : "grid-cols-3 sm:grid-cols-4"
        )}
      >
        {preview.map((item, index) => (
          <Tile
            key={item.id}
            item={item}
            index={index}
            name={name}
            big={mosaic && index === 0}
            extra={index === preview.length - 1 ? hidden : 0}
            onOpen={setOpenIndex}
          />
        ))}
      </div>

      {items.length > 1 && (
        <button
          type="button"
          onClick={() => setOpenIndex(0)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline-offset-4 hover:underline"
        >
          <Images className="size-4" />
          View all {items.length} photos
        </button>
      )}

      <GalleryLightbox
        items={items}
        index={openIndex}
        onIndexChange={setOpenIndex}
        onClose={() => setOpenIndex(null)}
        title={`Photos of work by ${name}`}
      />
    </div>
  );
}
