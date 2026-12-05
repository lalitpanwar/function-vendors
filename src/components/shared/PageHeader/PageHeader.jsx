import Link from "next/link";

/**
 * PageHeader
 *
 * Title on the left, a small "Home / Title" trail on the right.
 *
 * @param {string} title
 * @param {string} [description]
 * @param {React.ReactNode} [action] - Typically a <Button>, rendered as-is.
 */
export function PageHeader({ title, description, action }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
      <div className="min-w-0">
        <h1 className="font-heading text-xl font-semibold tracking-tight wrap-break-word sm:text-2xl">{title}</h1>
        {description ? <p className="mt-0.5 text-sm text-muted-foreground wrap-break-word">{description}</p> : null}
      </div>

      <div className="flex items-center gap-4">
        <nav aria-label="breadcrumb" className="hidden text-sm text-muted-foreground sm:block">
          <Link href="/dashboard/manage/overview" className="hover:text-foreground">
            Home
          </Link>
          <span className="mx-1.5">/</span>
          <span className="text-primary">{title}</span>
        </nav>
        {action ? <div className="flex items-center gap-2">{action}</div> : null}
      </div>
    </div>
  );
}
