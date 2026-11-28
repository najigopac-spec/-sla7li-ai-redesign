"use client";

import { useId, useState, useSyncExternalStore, type ReactNode } from "react";

const desktopQuery = "(min-width:768px)";
function subscribeViewport(changed: () => void): () => void {
  const media = window.matchMedia(desktopQuery);
  media.addEventListener("change", changed);
  return () => media.removeEventListener("change", changed);
}

/** A bounded two-row viewport: the summary owns a row, never overlays actions. */
export function SummaryLayout({ children, summary, label, className = "", height = "100dvh" }: {
  children: ReactNode;
  summary: ReactNode;
  label: ReactNode;
  className?: string;
  /** Set to the available viewport height when the page has a header. */
  height?: string;
}) {
  const id = useId();
  const desktop = useSyncExternalStore(subscribeViewport, () => window.matchMedia(desktopQuery).matches, () => false);
  const [expanded, setExpanded] = useState(false);
  return <section className={`scaffold-summary-layout ${className}`} style={{ blockSize: height }}>
    <div className="scaffold-summary-main">{children}</div>
    <details className="scaffold-summary-panel" open={desktop || expanded}
      onToggle={event => { if (!desktop) setExpanded(event.currentTarget.open); }}>
      <summary aria-controls={id}>{label}</summary>
      <div id={id} className="scaffold-summary-content">{summary}</div>
    </details>
    <style>{`
      .scaffold-summary-layout { display:grid; grid-template-rows:minmax(0,1fr) auto; min-block-size:0; }
      .scaffold-summary-main { min-inline-size:0; min-block-size:0; overflow:auto; }
      .scaffold-summary-panel { min-inline-size:0; max-block-size:50dvh; overflow:auto; padding-block-end:env(safe-area-inset-bottom); }
      .scaffold-summary-panel > summary { cursor:pointer; padding:1rem; }
      @media (min-width:768px) {
        .scaffold-summary-layout { grid-template-columns:minmax(0,1fr) minmax(16rem,24rem); grid-template-rows:minmax(0,1fr); }
        .scaffold-summary-panel { max-block-size:100%; }
        .scaffold-summary-panel > summary { display:none; }
        .scaffold-summary-panel > .scaffold-summary-content { display:block; }
        .scaffold-summary-panel::details-content { content-visibility:visible; }
      }
    `}</style>
  </section>;
}
