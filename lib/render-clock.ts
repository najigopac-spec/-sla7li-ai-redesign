"use client";

import { useEffect, useState } from "react";

/** SSR and the first client render use exactly the serialized server instant.
 * A delayed/cached document catches up only after mount. Cleanup handles StrictMode.
 */
export function useRenderClock(initialNowMs: number): number {
  const [clock, setClock] = useState({ initialNowMs, nowMs: initialNowMs });
  useEffect(() => {
    const tick = () => setClock({ initialNowMs, nowMs: Date.now() });
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [initialNowMs]);
  // A new server snapshot (e.g. navigation) gets its own first render, then resumes ticking.
  return clock.initialNowMs === initialNowMs ? clock.nowMs : initialNowMs;
}
