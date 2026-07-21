export type DatedEntry = {start?: string; end?: string; [k: string]: unknown};

// Most-recent start first. Empty/undefined start sorts last (oldest).
// Compares by 4-digit year only; entries sharing a year keep input order (stable). Month precision is ignored.
export function sortByStartDesc<T extends DatedEntry>(entries: T[]): T[] {
  const yr = (s?: string) => (s && /\d{4}/.test(s) ? Number(s.match(/\d{4}/)![0]) : -Infinity);
  return [...entries].sort((a, b) => yr(b.start) - yr(a.start));
}
