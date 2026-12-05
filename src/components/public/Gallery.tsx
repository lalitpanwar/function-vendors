"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

export type GalleryImage = { id: string; thumb: string; large: string };

/** Photo grid; a tap opens a lightbox with arrows, keyboard (←/→/Esc) and swipe. */
export function Gallery({ images, name }: { images: GalleryImage[]; name: string }) {
  const [current, setCurrent] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);
  const count = images.length;

  const go = useCallback((step: number) => setCurrent((i) => (i === null ? i : (i + step + count) % count)), [count]);

  useEffect(() => {
    if (current === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, go]);

  // Warm the neighbours so next/previous feel instant.
  useEffect(() => {
    if (current === null || count < 2) return;
    for (const i of [(current + 1) % count, (current - 1 + count) % count]) new Image().src = images[i].large;
  }, [current, count, images]);

  return (
    <>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {images.map((image, index) => (
          <li key={image.id} className="aspect-[4/3] overflow-hidden rounded-lg bg-muted">
            <button type="button" onClick={() => setCurrent(index)} className="block size-full cursor-zoom-in" aria-label={`${name} फोटो ${index + 1} बड़ी करें`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.thumb} alt={`${name} फोटो ${index + 1}`} loading={index < 6 ? "eager" : "lazy"} className="size-full object-cover transition-transform duration-300 hover:scale-105" />
            </button>
          </li>
        ))}
      </ul>

      <Dialog open={current !== null} onOpenChange={(open: boolean) => !open && setCurrent(null)}>
        <DialogContent
          showCloseButton={false}
          className="flex h-[92dvh] max-w-[96vw] flex-col gap-0 border-0 bg-black/95 p-0 text-white sm:max-w-6xl"
          onTouchStart={(e: React.TouchEvent) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e: React.TouchEvent) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          <DialogTitle className="sr-only">{name} की फोटो</DialogTitle>
          <DialogDescription className="sr-only">तीर वाले बटन या कीबोर्ड के तीर से फोटो बदलें।</DialogDescription>

          <div className="flex items-center justify-between px-4 py-3 text-sm">
            <span>{current !== null ? `${current + 1} / ${count}` : ""}</span>
            <button type="button" onClick={() => setCurrent(null)} className="inline-flex size-9 items-center justify-center rounded-full hover:bg-white/15" aria-label="बंद करें">
              <X className="size-5" />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-4">
            {current !== null && (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={images[current].id} src={images[current].large} alt={`${name} फोटो ${current + 1}`} className="max-h-full max-w-full object-contain" />
            )}
            {count > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} className="absolute left-2 flex size-11 items-center justify-center rounded-full bg-white/15 hover:bg-white/30" aria-label="पिछली फोटो">
                  <ChevronLeft className="size-6" />
                </button>
                <button type="button" onClick={() => go(1)} className="absolute right-2 flex size-11 items-center justify-center rounded-full bg-white/15 hover:bg-white/30" aria-label="अगली फोटो">
                  <ChevronRight className="size-6" />
                </button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
