import path from "node:path";
import { fonts, type FontId } from "./fonts";

/** Engines explicitly select their fonts; the web font source is lib/fonts.ts. */
export function engineFontPaths(ids: readonly FontId[], projectRoot = process.cwd()): string[] {
  return ids.map(id => path.resolve(projectRoot, fonts[id].ttf));
}
