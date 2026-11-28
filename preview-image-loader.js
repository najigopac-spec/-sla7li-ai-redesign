"use client";
export default function previewImageLoader({ src }) {
  const base = process.env.NEXT_PUBLIC_PREVIEW_BASE_PATH || "";
  if (!src || /^https?:\/\//.test(src) || src.startsWith("data:") || src.startsWith("blob:")) return src;
  if (base && (src === base || src.startsWith(base + "/"))) return src;
  return base + (src.startsWith("/") ? src : "/" + src);
}
