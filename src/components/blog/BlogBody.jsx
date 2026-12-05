import { PortableText } from "@portabletext/react";

import { ShimmerImage } from "@/components/shared/ShimmerImage";
import { sanityImageUrl } from "@/lib/sanity/image";

const isExternal = (href) => /^https?:\/\//i.test(href ?? "");

/** Styling for every block a writer can use in Sanity. Nothing else renders. */
const components = {
  block: {
    normal: ({ children }) => <p className="my-4 text-base leading-8 text-foreground/90">{children}</p>,
    h2: ({ children }) => <h2 className="mt-10 mb-3 font-display text-2xl font-bold text-ink">{children}</h2>,
    h3: ({ children }) => <h3 className="mt-8 mb-2 font-display text-xl font-bold text-ink">{children}</h3>,
    h4: ({ children }) => <h4 className="mt-6 mb-2 font-display text-lg font-bold text-ink">{children}</h4>,
    blockquote: ({ children }) => (
      <blockquote className="my-6 border-l-4 border-brand bg-brand-soft/50 py-2 pl-4 text-brown italic">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="my-4 list-disc space-y-2 pl-6 leading-8">{children}</ul>,
    number: ({ children }) => <ol className="my-4 list-decimal space-y-2 pl-6 leading-8">{children}</ol>,
  },
  marks: {
    link: ({ value, children }) =>
      isExternal(value?.href) ? (
        <a
          href={value.href}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="font-medium text-brand underline underline-offset-2"
        >
          {children}
        </a>
      ) : (
        <a href={value?.href} className="font-medium text-brand underline underline-offset-2">
          {children}
        </a>
      ),
  },
  types: {
    image: ({ value }) => {
      if (!value?.url) return null;
      return (
        <figure className="my-8">
          <ShimmerImage
            src={sanityImageUrl(value.url, { width: 1000 })}
            alt={value.alt || ""}
            width={value.width}
            height={value.height}
            className="w-full rounded-2xl"
            imgClassName="h-auto w-full object-cover"
          />
          {value.caption && (
            <figcaption className="mt-2 text-center text-sm text-muted-foreground">{value.caption}</figcaption>
          )}
        </figure>
      );
    },
  },
};

export function BlogBody({ value }) {
  return <PortableText value={value ?? []} components={components} />;
}
