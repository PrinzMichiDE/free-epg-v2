export type M3uEntryStatus = "matched" | "uncertain" | "unmatched";

export const HIGH_CONFIDENCE = 90;
export const MEDIUM_CONFIDENCE = 60;

/**
 * Matched share as a whole percentage for display. Returns 0 for empty or
 * invalid playlists instead of NaN/Infinity.
 */
export function matchRate(matched: number, total: number): number {
  if (!Number.isFinite(matched) || !Number.isFinite(total) || total <= 0) {
    return 0;
  }
  const rate = Math.round((matched / total) * 100);
  return Math.min(100, Math.max(0, rate));
}

export function entryStatus(confidence: number): M3uEntryStatus {
  if (!Number.isFinite(confidence)) return "unmatched";
  if (confidence >= HIGH_CONFIDENCE) return "matched";
  if (confidence >= MEDIUM_CONFIDENCE) return "uncertain";
  return "unmatched";
}
