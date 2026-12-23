import type { EnglishFontId, GreekFontId } from "./types";

export interface FontOption<T extends string> {
  id: T;
  label: string;
  category: "serif" | "sans";
  note: string;
  cssFamily: string;
}

export const ENGLISH_FONTS: FontOption<EnglishFontId>[] = [
  {
    id: "crimson-pro",
    label: "Crimson Pro",
    category: "serif",
    note: "Minion Pro / Garalde book lineage",
    cssFamily: '"Crimson Pro", Georgia, serif',
  },
  {
    id: "eb-garamond",
    label: "EB Garamond",
    category: "serif",
    note: "Classic 16th-century Garamond revival",
    cssFamily: '"EB Garamond", Georgia, serif',
  },
  {
    id: "source-serif-4",
    label: "Source Serif 4",
    category: "serif",
    note: "Adobe optical-size editorial serif",
    cssFamily: '"Source Serif 4", Georgia, serif',
  },
  {
    id: "source-sans-3",
    label: "Source Sans 3",
    category: "sans",
    note: "Warm humanist sans-serif",
    cssFamily: '"Source Sans 3", -apple-system, sans-serif',
  },
  {
    id: "plus-jakarta-sans",
    label: "Plus Jakarta Sans",
    category: "sans",
    note: "Clean modern editorial sans",
    cssFamily: '"Plus Jakarta Sans", -apple-system, sans-serif',
  },
];

export const GREEK_FONTS: FontOption<GreekFontId>[] = [
  {
    id: "gentium-plus",
    label: "Gentium Plus",
    category: "serif",
    note: "Full polytonic scholarly serif",
    cssFamily: '"Gentium Plus", "EB Garamond", Palatino, serif',
  },
  {
    id: "eb-garamond",
    label: "EB Garamond",
    category: "serif",
    note: "Classical Renaissance Greek & Latin",
    cssFamily: '"EB Garamond", "Gentium Plus", Palatino, serif',
  },
  {
    id: "gfs-didot",
    label: "GFS Didot",
    category: "serif",
    note: "Traditional Greek editorial type",
    cssFamily: '"GFS Didot", "Gentium Plus", Palatino, serif',
  },
];

export function getEnglishFontFamily(id: EnglishFontId): string {
  return ENGLISH_FONTS.find((f) => f.id === id)?.cssFamily ?? ENGLISH_FONTS[0].cssFamily;
}

export function getGreekFontFamily(id: GreekFontId): string {
  return GREEK_FONTS.find((f) => f.id === id)?.cssFamily ?? GREEK_FONTS[0].cssFamily;
}
