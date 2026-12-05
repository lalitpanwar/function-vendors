import { create } from "qrcode";

/** QR code as inline SVG. Renders on the server too, so there is no extra request and no layout shift. */
export function QrCode({ value, size = 192, margin = 2, label = "QR code", fg = "#14202e", bg = "#ffffff", className }: { value: string; size?: number; margin?: number; label?: string; fg?: string; bg?: string; className?: string }) {
  const { modules } = create(value, { errorCorrectionLevel: "M" });
  const count = modules.size;
  const cells: string[] = [];
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (modules.get(row, col)) cells.push(`M${col + margin},${row + margin}h1v1h-1z`);
    }
  }
  const total = count + margin * 2;
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${total} ${total}`} width={size} height={size} shapeRendering="crispEdges" className={className}>
      <rect width={total} height={total} fill={bg} />
      <path d={cells.join("")} fill={fg} />
    </svg>
  );
}
