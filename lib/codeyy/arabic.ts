import { toLatinDigits } from "./digits";

/** These same constants drive PostgreSQL's immutable normalizer in search.ts. */
export const ARABIC_SEARCH_FROM = "أإآٱؤئةى٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹";
export const ARABIC_SEARCH_TO = "ااااويهي01234567890123456789";
export const ARABIC_SEARCH_MARKS = "[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u08d3-\u08ff\u0640]";
const SEARCH_MAP = new Map([...ARABIC_SEARCH_FROM].map((char, index) => [char, ARABIC_SEARCH_TO[index]]));

/** Search key only: retain the original spelling in display/storage columns. */
export function normalizeArabic(value: string): string {
  return [...toLatinDigits(value.normalize("NFKC"))].map((char) => SEARCH_MAP.get(char) ?? char).join("")
    .replace(new RegExp(ARABIC_SEARCH_MARKS, "gu"), "")
    .toLowerCase().replace(/\s+/gu, " ").trim();
}
