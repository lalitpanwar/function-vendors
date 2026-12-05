import { create } from "qrcode";

/**
 * QrCode — a QR code as inline SVG. Synchronous and dependency-light: it
 * renders on the server too, so the code is in the HTML with no extra
 * request and no layout shift. Pass any text (usually a URL).
 *
 * @param {string} value - what the code encodes
 * @param {number} [size=192] - rendered size in px
 * @param {number} [margin=2] - quiet zone, in modules
 * @param {string} [label] - accessible name
 * @param {string} [fg="#111827"] - dark modules (ink by default)
 * @param {string} [bg="#ffffff"] - background
 */
export function QrCode({ value, size = 192, margin = 2, label = "QR code", fg = "#111827", bg = "#ffffff", className }) {
  const { modules } = create(value, { errorCorrectionLevel: "M" });
  const count = modules.size;
  const cells = [];
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (modules.get(row, col)) cells.push(`M${col + margin},${row + margin}h1v1h-1z`);
    }
  }
  const total = count + margin * 2;

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${total} ${total}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      className={className}
    >
      <rect width={total} height={total} fill={bg} />
      <path d={cells.join("")} fill={fg} />
    </svg>
  );
}
