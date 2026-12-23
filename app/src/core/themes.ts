import type { FontSizeId, ThemeId } from "./types";

export interface ThemeOption {
  id: ThemeId;
  label: string;
  note: string;
  swatchBg: string;
  swatchSurface: string;
  swatchAccent: string;
  metaColor: string;
}

export const THEMES: ThemeOption[] = [
  {
    id: "obsidian",
    label: "Obsidian Bronze",
    note: "Dark scholarly study mode",
    swatchBg: "#141311",
    swatchSurface: "#1d1b18",
    swatchAccent: "#c89b54",
    metaColor: "#141311",
  },
  {
    id: "parchment",
    label: "Vellum Parchment",
    note: "Warm ivory daylight paper",
    swatchBg: "#f6f1e6",
    swatchSurface: "#fffcf6",
    swatchAccent: "#8a5a1e",
    metaColor: "#f6f1e6",
  },
  {
    id: "aegean",
    label: "Midnight Aegean",
    note: "Deep Mediterranean navy & gold",
    swatchBg: "#0d1522",
    swatchSurface: "#152033",
    swatchAccent: "#d4a853",
    metaColor: "#0d1522",
  },
  {
    id: "sepia",
    label: "Sepia Manuscript",
    note: "Low-glare antique codex tone",
    swatchBg: "#eadec8",
    swatchSurface: "#f4ebd9",
    swatchAccent: "#7c471b",
    metaColor: "#eadec8",
  },
  {
    id: "slate",
    label: "Daylight Slate",
    note: "Crisp modern high-contrast light",
    swatchBg: "#f4f6f9",
    swatchSurface: "#ffffff",
    swatchAccent: "#2e5e99",
    metaColor: "#f4f6f9",
  },
  {
    id: "eink",
    label: "E-Ink Paper (B&W)",
    note: "High-contrast monochrome for Boox & e-readers",
    swatchBg: "#ffffff",
    swatchSurface: "#eeeeee",
    swatchAccent: "#111111",
    metaColor: "#ffffff",
  },
];

export interface FontSizeOption {
  id: FontSizeId;
  label: string;
  scale: number;
}

export const FONT_SIZES: FontSizeOption[] = [
  { id: "sm", label: "Small", scale: 0.85 },
  { id: "md", label: "Medium", scale: 1.0 },
  { id: "lg", label: "Large", scale: 1.2 },
  { id: "xl", label: "Extra Large", scale: 1.4 },
];

export function getFontScale(id: FontSizeId): number {
  return FONT_SIZES.find((f) => f.id === id)?.scale ?? 1.0;
}

export function getThemeMetaColor(id: ThemeId): string {
  return THEMES.find((t) => t.id === id)?.metaColor ?? "#141311";
}

/**
 * Detect monochrome / B&W e-ink screens (e.g. Onyx Boox Carta, Kindle, Kobo, Supernote)
 * using CSS Media Queries + Android e-ink User-Agent heuristics (excluding color Kaleido models).
 */
export function isMonochromeOrEInkDevice(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (
      window.matchMedia?.("(monochrome)").matches ||
      window.matchMedia?.("(color: 0)").matches ||
      window.matchMedia?.("(update: slow)").matches
    ) {
      return true;
    }
  } catch {
    /* ignore */
  }

  const ua = navigator.userAgent || "";
  const isEInkBrand =
    /\b(ONYX|BOOX|Kindle|Kobo|PocketBook|Supernote|reMarkable|Meebook|Boyue|Likebook|Hisense\s*A[579])\b/i.test(
      ua
    );
  if (!isEInkBrand) return false;

  // Exclude known color Kaleido e-ink models so they keep full color themes
  const isColorEInk =
    /\b(Color|Kaleido|Air\s*[34]\s*C|Ultra\s*C|Mini\s*C|Nova\s*Air\s*C|Tab\s*C)\b/i.test(ua);
  return !isColorEInk;
}
