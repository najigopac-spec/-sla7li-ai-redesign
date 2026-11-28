import localFont from "next/font/local";
export const displayFontFamily = "readex-pro-card";
export const displayFont = localFont({src: [{ path: "../app/fonts/readex-pro-400.woff2", weight: "400", style: "normal" }, { path: "../app/fonts/readex-pro-500.woff2", weight: "500", style: "normal" }, { path: "../app/fonts/readex-pro-700.woff2", weight: "700", style: "normal" }], variable: "--font-display-ar", display: "swap"});
export const bodyFont = localFont({src: [{ path: "../app/fonts/ibm-plex-sans-arabic-400.woff2", weight: "400", style: "normal" }, { path: "../app/fonts/ibm-plex-sans-arabic-500.woff2", weight: "500", style: "normal" }, { path: "../app/fonts/ibm-plex-sans-arabic-700.woff2", weight: "700", style: "normal" }], variable: "--font-body-ar", display: "swap"});
export const fontClassName = [displayFont.variable, bodyFont.variable].join(" ");
