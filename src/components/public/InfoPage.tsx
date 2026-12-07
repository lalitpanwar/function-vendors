import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/schema";
import Link from "next/link";

import { Breadcrumbs } from "@/components/public/ui";
import { INFO_PAGES } from "@/lib/info-pages";
import { cn } from "@/lib/utils";

export type InfoSection = { id: string; title: string; body: React.ReactNode };

const linkClass = "block rounded-md py-1.5 text-sm text-muted-foreground hover:text-primary";

/** About, contact and policy pages: a link menu on the left, the text on the right. */
export function InfoPage({ path, title, note, sections }: { path: (typeof INFO_PAGES)[number]["href"]; title: string; note?: string; sections: InfoSection[] }) {
  return (
    <main lang="en" className="mx-auto max-w-6xl px-4 py-4 sm:py-6">
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: title, path }])} />
      <Breadcrumbs crumbs={[{ label: "Home", href: "/" }, { label: title }]} />
      <div className="mt-4 grid items-start gap-6 lg:grid-cols-[250px_1fr]">
        <aside className="order-last space-y-4 lg:order-none rounded-2xl border bg-white p-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
          <nav aria-label="On this page" className="hidden lg:block">
            <p className="mb-1 text-xs font-bold text-ink">On this page</p>
            <ul>
              {sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className={linkClass}>
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="More pages" className="lg:border-t lg:pt-3">
            <p className="mb-1 text-xs font-bold text-ink">More pages</p>
            <ul>
              {INFO_PAGES.map((page) => (
                <li key={page.href}>
                  <Link href={page.href} aria-current={page.href === path ? "page" : undefined} className={cn(linkClass, page.href === path && "font-semibold text-primary")}>
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <article className="rounded-2xl border bg-white p-5 sm:p-8">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{title}</h1>
          {note && <p className="mt-1 text-sm text-muted-foreground">{note}</p>}
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="mt-8 scroll-mt-20">
              <h2 className="font-display text-lg font-bold text-ink sm:text-xl">{section.title}</h2>
              <div className="mt-2 space-y-3 leading-7 text-[#374151] [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">{section.body}</div>
            </section>
          ))}
        </article>
      </div>
    </main>
  );
}
