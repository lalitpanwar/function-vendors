/**
 * -------------------------------------
 * File: profession-style.js
 *
 * Purpose: one icon (and, where we have one, a photo) per profession so each
 * trade is recognisable on the marketplace (home tiles, listing heroes,
 * cards), plus small display helpers shared by those surfaces. Colors are
 * NOT per-profession — the marketplace sticks to its two brand colors (see
 * globals.css).
 *
 * Server-only in practice — the icons are component references, which
 * can't be passed as props into Client Components.
 * -------------------------------------
 */

import { Bug, Droplets, Hammer, PaintRoller, Snowflake, Sparkles, Wrench, Zap } from "lucide-react";

const PROFESSION_ICONS = {
  electrician: Zap,
  plumber: Droplets,
  carpenter: Hammer,
  painter: PaintRoller,
  "ac-repair": Snowflake,
  cleaning: Sparkles,
  "pest-control": Bug,
};

export function getProfessionIcon(slug) {
  return PROFESSION_ICONS[slug] ?? Wrench;
}

// Photos in public/images/services (Unsplash, free licence). Professions
// without one fall back to their icon.
const PROFESSION_IMAGES = {
  electrician: "/images/services/electrician.webp",
  plumber: "/images/services/plumber.webp",
  carpenter: "/images/services/carpenter.webp",
  painter: "/images/services/painter.webp",
};

export function getProfessionImage(slug) {
  return PROFESSION_IMAGES[slug] ?? null;
}

/** Primary profession of a professional record ({ professions: [{ isPrimary, profession }] }). */
export function getPrimaryProfession(professional) {
  return (
    professional.professions.find((p) => p.isPrimary)?.profession ?? professional.professions[0]?.profession ?? null
  );
}

/**
 * The trade to show on a card. When the visitor is looking at one trade
 * (a /carpenter/… page, or a trade filter), a multi-skilled professional is
 * shown AS that trade, not as their primary one: someone browsing carpenters
 * must not see "Electrician" on the card.
 */
export function getProfessionFor(professional, professionId) {
  const match = professionId ? professional.professions.find((p) => p.profession.id === professionId) : null;
  return match?.profession ?? getPrimaryProfession(professional);
}

/** The services belonging to that trade, so the "from ₹X" price matches the trade shown. Falls back to all. */
export function getServicesFor(professional, professionId) {
  if (!professionId) return professional.services;
  const own = professional.services.filter((s) => s.service?.professionId === professionId);
  return own.length > 0 ? own : professional.services;
}

/** Lowest listed service price, or null — for "from ₹X" on cards. Accepts Prisma Decimal. */
export function getStartingPrice(services) {
  const prices = (services ?? []).map((s) => (s.price != null ? Number(s.price) : null)).filter((p) => p != null);
  return prices.length > 0 ? Math.min(...prices) : null;
}

export function formatRupees(amount) {
  return `₹${Number(amount).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}
