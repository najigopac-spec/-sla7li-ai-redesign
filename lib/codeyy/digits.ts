import { toPolicyDigits } from "../format";

/** The project format policy owns all digit conversion, including Persian input. */
export const toLatinDigits = (value: string): string => toPolicyDigits(value, "western");
export const toArabicDigits = (value: string): string => toPolicyDigits(value, "arabic-indic");
