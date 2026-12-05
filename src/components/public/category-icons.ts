import { Building2, Camera, ChefHat, Crown, Droplets, Flame, Flower2, Hand, Lightbulb, Mail, Mic, Music, PartyPopper, Sparkles, Store, Tent, UtensilsCrossed } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Category } from "@prisma/client";

export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  MARRIAGE_HALL: Building2,
  TENT_HOUSE: Tent,
  HALWAI: ChefHat,
  DJ_BAND_DHOL: Music,
  LIGHT_DECORATION: Lightbulb,
  WATER_SUPPLIER: Droplets,
  BALLOON_DECORATOR: PartyPopper,
  PHOOL_WALA: Flower2,
  GHODI_BAGGI: Crown,
  JAGRAN_PARTY: Mic,
  PANDIT: Flame,
  BARTAN_RENT: UtensilsCrossed,
  MEHNDI_ARTIST: Hand,
  MAKEUP_ARTIST: Sparkles,
  PHOTOGRAPHER: Camera,
  CARD_PRINTING: Mail,
  OTHER: Store,
};
