/**
 * PageHeader
 *
 * @param {string} title
 * @param {string} [description]
 * @param {React.ReactNode} [action] - Typically a <Button>, rendered as-is.
 */
export function PageHeader({ title, description, action }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <h1 className="font-heading text-2xl font-semibold tracking-tight wrap-break-word">{title}</h1>
        {description ? (
          <p className="text-sm text-muted-foreground wrap-break-word">{description}</p>
        ) : null}
      </div>

      {action ? <div className="flex items-center gap-2">{action}</div> : null}
    </div>
  );
}