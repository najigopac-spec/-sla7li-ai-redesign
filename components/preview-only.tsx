import type { ReactNode } from "react";

/** Presentation only, using the existing preview authority. */
export function PreviewOnly({ children }: { children: ReactNode }) {
  return process.env.CODEYY_PREVIEW_MODE === "true" ? children : null;
}
