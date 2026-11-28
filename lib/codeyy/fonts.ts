import sources from "../../public/fonts/codeyy/sources.json";

export type ArabicFontId =
  | "noto-naskh-arabic" | "noto-kufi-arabic" | "noto-sans-arabic"
  | "ibm-plex-sans-arabic" | "amiri" | "cairo" | "tajawal"
  | "alexandria" | "readex-pro" | "almarai" | "changa" | "lalezar" | "lemonada";
export type FontId = ArabicFontId | "saudi-riyal" | "dirham";

export interface LocalFont {
  id: FontId;
  family: string;
  /** Relative to the project root, for PDF/image/Office engines. */
  ttf: string;
  licence: string;
  spdx: "OFL-1.1" | "MIT";
  weight: readonly [number, number];
}

export const fonts = Object.fromEntries(sources.map((source): [FontId, LocalFont] => {
  const directory = `public/fonts/codeyy/${source.id}`;
  return [source.id as FontId, {
    id: source.id as FontId, family: source.family,
    ttf: `${directory}/font.ttf`,
    licence: `${directory}/${source.licence}`, spdx: source.spdx as LocalFont["spdx"],
    weight: [source.weight[0], source.weight[1]],
  }];
})) as Record<FontId, LocalFont>;

export const currencyGlyphs = {
  SAR: { symbol: "\u20c1", text: "ر.س", font: fonts["saudi-riyal"] },
  AED: { symbol: "\u20c3", text: "د.إ", font: fonts.dirham },
} as const;

/** Select text explicitly for plain text, CSV, email or an engine without font embedding. */
export function currencyText(currency: keyof typeof currencyGlyphs, mode: "text" | "symbol" = "text"): string {
  return currencyGlyphs[currency][mode];
}
