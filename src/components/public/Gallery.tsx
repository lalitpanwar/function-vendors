"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

export type GalleryImage = { id: string; thumb: string; large: string; strip: string };

/** Photo mosaic; a tap opens a lightbox with arrows, keyboard (←/→/Esc) and swipe. */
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
      {/* Only what is on screen is downloaded: one cover on phones, three tiles from sm up.
          Every other photo is fetched when the viewer reaches it. */}
      <div className="relative">
        <ul className={`grid gap-2 sm:h-[420px] ${count >= 3 ? "sm:grid-cols-[2fr_1fr] sm:grid-rows-2" : count === 2 ? "sm:grid-cols-2" : ""}`}>
          {images.slice(0, 3).map((image, index) => (
            <li
              key={image.id}
              className={`min-h-0 overflow-hidden rounded-2xl bg-muted ${index === 0 ? `aspect-[4/3] sm:aspect-auto ${count >= 3 ? "sm:row-span-2" : ""}` : "hidden sm:block"}`}
            >
              <button type="button" onClick={() => setCurrent(index)} className="block size-full cursor-zoom-in" aria-label={`${name} फोटो ${index + 1} बड़ी करें`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={index === 0 ? image.large : image.thumb} alt={`${name} फोटो ${index + 1}`} fetchPriority={index === 0 ? "high" : "auto"} loading={index === 0 ? "eager" : "lazy"} className="size-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
        {count > 1 && (
          <button type="button" onClick={() => setCurrent(window.matchMedia("(min-width: 640px)").matches ? 0 : 1)} className="absolute right-3 bottom-3 inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-2 text-sm font-semibold text-ink">
            <Images className="size-4" />
            <span className="sm:hidden">+{count - 1} और फोटो</span>
            <span className="hidden sm:inline">सभी {count} फोटो</span>
          </button>
        )}
      </div>

      <Dialog open={current !== null} onOpenChange={(open: boolean) => !open && setCurrent(null)}>
        <DialogContent
          showCloseButton={false}
          className="top-0 left-0 flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-0 bg-black p-0 text-white ring-0 sm:max-w-none"
          onTouchStart={(e: React.TouchEvent) => (touchX.current = (e.target as HTMLElement).closest("ul") ? null : e.touches[0].clientX)}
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

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-2">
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

          {count > 1 && (
            <ul className="flex shrink-0 gap-2 overflow-x-auto px-4 py-3 [justify-content:safe_center]">
              {images.map((image, index) => (
                <li key={image.id} className="shrink-0">
                  <button
                    type="button"
                    ref={index === current ? (el) => el?.scrollIntoView({ block: "nearest", inline: "center" }) : undefined}
                    onClick={() => setCurrent(index)}
                    aria-label={`फोटो ${index + 1}`}
                    aria-current={index === current}
                    className={`block h-14 w-20 overflow-hidden rounded-md border-2 transition-opacity sm:h-16 sm:w-24 ${index === current ? "border-white" : "border-transparent opacity-50 hover:opacity-100"}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image.strip} alt="" loading="lazy" className="size-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
