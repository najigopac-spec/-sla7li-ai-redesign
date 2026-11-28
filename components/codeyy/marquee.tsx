"use client";

import { useState, type CSSProperties } from "react";
import styles from "./marquee.module.css";

export interface MarqueeItem {
  id: string;
  name: string;
  textDirection?: "auto" | "rtl" | "ltr";
}

export interface MarqueeProps {
  items: readonly MarqueeItem[];
  label: string;
  pauseLabel: string;
  resumeLabel: string;
  /** Physical motion, independent of the document and item text directions. */
  motion?: "left" | "right";
  textDirection?: "auto" | "rtl" | "ltr";
  durationSeconds?: number;
  /** Use the project's spacing token, e.g. var(--space-6). */
  gap?: string;
  className?: string;
  itemClassName?: string;
}

/** Two equal groups each cover at least the viewport. Both move by exactly
 * their own width, so the next copy occupies the same pixels at every wrap.
 * Only the clipping viewport owns LTR geometry; names keep their own bidi. */
export function Marquee({ items, label, pauseLabel, resumeLabel, motion = "left",
  textDirection = "auto", durationSeconds = 45, gap = "1em", className,
  itemClassName }: MarqueeProps) {
  const [paused, setPaused] = useState(false);
  if (!items.length) return null;
  const duration = Number.isFinite(durationSeconds) && durationSeconds > 0 ? durationSeconds : 45;
  const variables = { "--marquee-duration": `${duration}s`, "--marquee-gap": gap } as CSSProperties;
  return (
    <section aria-label={label} className={[styles.root, className].filter(Boolean).join(" ")}
      style={variables} data-paused={paused}>
      <div className={styles.viewport} dir="ltr" data-marquee-viewport>
        <div className={styles.track} data-motion={motion}>
          {[0, 1].map(copy => (
            <ul key={copy} className={styles.group} aria-hidden={copy === 1 ? true : undefined}
              data-marquee-copy={copy}>
              {items.map(item => (
                <li key={item.id} className={[styles.item, itemClassName].filter(Boolean).join(" ")}
                  dir={item.textDirection ?? textDirection} data-marquee-item={item.id}>
                  {item.name}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <button type="button" className={styles.control} aria-pressed={paused}
        onClick={() => setPaused(value => !value)}>{paused ? resumeLabel : pauseLabel}</button>
    </section>
  );
}
