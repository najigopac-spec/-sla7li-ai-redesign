"use client";

import { usePathname } from "next/navigation";

/** A route locale precedes the document language; unprefixed URLs inherit html lang. */
export function NotFoundLanguage() {
  const prefix = usePathname()?.split("/")[1];
  const language = prefix === "ar" || prefix === "en" ? prefix : null;
  return <style>{language
    ? `[data-not-found=${language === "ar" ? "en" : "ar"}]{display:none}`
    : "html:lang(ar) [data-not-found=en],html:not(:lang(ar)) [data-not-found=ar]{display:none}"}</style>;
}
