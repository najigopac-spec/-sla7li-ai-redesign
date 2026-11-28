/** A request/report snapshot: create on the server, then pass unchanged as props.
 * Never create at module scope or again in a client render/state initializer.
 * Capture random IDs and environment-dependent labels in `values` here too.
 */
export type SnapshotValue = string | number | boolean | null | SnapshotValue[] | { [key: string]: SnapshotValue };
export interface RenderSnapshot<T extends SnapshotValue = SnapshotValue> {
  nowMs: number;
  generatedAtIso: string;
  values: T;
}

export function createRenderSnapshot(capture?: undefined, nowMs?: number): RenderSnapshot<null>;
export function createRenderSnapshot<T extends SnapshotValue>(capture: (nowMs: number) => T, nowMs?: number): RenderSnapshot<T>;
export function createRenderSnapshot<T extends SnapshotValue>(
  capture?: (nowMs: number) => T,
  nowMs: number = Date.now(),
): RenderSnapshot<T | null> {
  if (!Number.isFinite(nowMs)) throw new RangeError("Snapshot time must be finite");
  return { nowMs, generatedAtIso: new Date(nowMs).toISOString(), values: capture ? capture(nowMs) : null };
}

export interface RemainingParts { days: number; hours: number; minutes: number; seconds: number }

/** Absolute ISO timestamp with Z/offset; expired/invalid targets return null. */
export function computeRemaining(targetIso: string, nowMs: number): RemainingParts | null {
  // An offset-free timestamp is host-timezone dependent, even with an injected clock.
  if (!/(?:Z|[+-]\d{2}:\d{2})$/i.test(targetIso)) return null;
  const diffMs = Date.parse(targetIso) - nowMs;
  if (!Number.isFinite(diffMs) || diffMs <= 0) return null;
  const seconds = Math.floor(diffMs / 1000);
  return {
    days: Math.floor(seconds / 86_400),
    hours: Math.floor((seconds % 86_400) / 3_600),
    minutes: Math.floor((seconds % 3_600) / 60),
    seconds: seconds % 60,
  };
}

// Next treats this re-export as a client reference; the pure exports above stay server-callable.
export { useRenderClock } from "./render-clock";
