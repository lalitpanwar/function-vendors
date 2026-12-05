"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2, X } from "lucide-react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cloudinaryImage } from "@/lib/cloudinary-url";
import { cn } from "@/lib/utils";
import { ShimmerImage } from "@/components/shared/ShimmerImage";

/**
 * Full-screen photo viewer. Only mounted while open, so the large images
 * are never downloaded unless someone actually views them; the next and
 * previous photos are preloaded so swiping feels instant.
 */
export function GalleryLightbox({ items, index, onIndexChange, onClose, title }) {
  const open = index !== null;
  const touchStartX = useRef(null);
  const [loadedId, setLoadedId] = useState(null);
  const count = items.length;

  const go = (delta) => onIndexChange((index + delta + count) % count);

  useEffect(() => {
    if (!open) return;
    function onKey(event) {
      if (event.key === "ArrowRight") onIndexChange((index + 1) % count);
      if (event.key === "ArrowLeft") onIndexChange((index - 1 + count) % count);
    }
    window.addEventListener("keydown", onKey);
    // Warm the neighbours.
    for (const i of [index + 1, index - 1]) {
      const item = items[(i + count) % count];
      if (item) new window.Image().src = cloudinaryImage(item.fileUrl, "large");
    }
    return () => window.removeEventListener("keydown", onKey);
  }, [open, index, count, items, onIndexChange]);

  if (!open) return null;
  const item = items[index];

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="flex h-[100dvh] max-h-none w-screen max-w-none flex-col gap-0 rounded-none border-0 bg-black p-0 ring-0 sm:max-w-none"
        onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchStartX.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          touchStartX.current = null;
        }}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>

        <div className="flex items-center justify-between px-4 py-3 text-sm text-white/80">
          <span>
            {index + 1} / {count}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16">
          {loadedId !== item.id && (
            <Loader2 className="absolute size-8 animate-spin text-white/60" aria-hidden />
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={item.id}
            ref={(node) => {
              if (node?.complete && node.naturalWidth > 0 && loadedId !== item.id) setLoadedId(item.id);
            }}
            src={cloudinaryImage(item.fileUrl, "large")}
            alt={item.title || title}
            decoding="async"
            onLoad={() => setLoadedId(item.id)}
            className={cn(
              "relative max-h-full max-w-full rounded-md object-contain transition-opacity duration-300",
              loadedId === item.id ? "opacity-100" : "opacity-0"
            )}
          />

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous photo"
                className="absolute left-2 hidden size-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:flex"
              >
                <ChevronLeft className="size-6" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next photo"
                className="absolute right-2 hidden size-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:flex"
              >
                <ChevronRight className="size-6" />
              </button>
            </>
          )}
        </div>

        {item.title && <p className="px-4 pt-2 text-center text-sm text-white/90">{item.title}</p>}

        {count > 1 && (
          <div className="flex gap-1.5 overflow-x-auto px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:justify-center">
            {items.map((thumb, i) => (
              <button
                key={thumb.id}
                type="button"
                onClick={() => onIndexChange(i)}
                aria-label={`Photo ${i + 1}`}
                className={cn(
                  "size-14 shrink-0 overflow-hidden rounded-md ring-2 transition",
                  i === index ? "ring-white" : "opacity-60 ring-transparent hover:opacity-100"
                )}
              >
                <ShimmerImage src={cloudinaryImage(thumb.fileUrl, "thumb")} className="size-full" imgClassName="object-cover" />
              </button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
