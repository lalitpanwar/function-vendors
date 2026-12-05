"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

/**
 * <img> with a placeholder: the wrapper shimmers until the image has loaded,
 * then the image fades in. Lazy by default. Give the WRAPPER its size
 * (e.g. `aspect-square`, `size-full`) via `className`; `imgClassName` styles
 * the image itself (object-fit etc).
 */
export function ShimmerImage({ src, alt = "", className, imgClassName, loading = "lazy", ...imgProps }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <span className={cn("relative block overflow-hidden", !loaded && "img-placeholder", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        // Already in the browser cache → no load event; check on mount.
        ref={(node) => {
          if (node?.complete && node.naturalWidth > 0 && !loaded) setLoaded(true);
        }}
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={cn("size-full transition-opacity duration-300", loaded ? "opacity-100" : "opacity-0", imgClassName)}
        {...imgProps}
      />
    </span>
  );
}
