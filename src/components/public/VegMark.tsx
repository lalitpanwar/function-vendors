/** Indian veg / non-veg symbol: square outline with a dot. Always shown next to a text label. */
export function VegMark({ kind, className = "" }: { kind: "veg" | "nonveg"; className?: string }) {
  const color = kind === "veg" ? "#0f8a3c" : "#c62828";
  return (
    <span aria-hidden className={`inline-flex size-4 shrink-0 items-center justify-center rounded-[3px] border-2 bg-white ${className}`} style={{ borderColor: color }}>
      <span className="size-1.5 rounded-full" style={{ backgroundColor: color }} />
    </span>
  );
}

/** Renders food-type text ("शाकाहारी, नॉन-वेज, ...") with a mark before the veg / non-veg parts. */
export function FoodTypeText({ text }: { text: string }) {
  const parts = text.replace("bina_pyaaz_lahsun", "बिना प्याज़-लहसुन").split(",").map((part) => part.trim()).filter(Boolean);
  return (
    <span className="flex flex-wrap gap-x-4 gap-y-1">
      {parts.map((part) => {
        const kind = part.includes("नॉन-वेज") ? "nonveg" : part.includes("शाकाहारी") ? "veg" : null;
        return (
          <span key={part} className="flex items-center gap-1.5">
            {kind && <VegMark kind={kind} />}
            {part}
          </span>
        );
      })}
    </span>
  );
}
