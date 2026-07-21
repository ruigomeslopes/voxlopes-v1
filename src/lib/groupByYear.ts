// src/lib/groupByYear.ts
export type YearGroup<T> = {year: number; items: T[]};

// Group items by the year of an accessor-provided date string. Newest year
// first; items without a date bucket under year 0 and sort last.
// The year is read from the ISO-8601 prefix (YYYY-…) rather than via `new Date`,
// so a date-only string like "2025-01-01" is not parsed as UTC midnight and
// rolled back a year in negative-offset timezones (e.g. Vercel edge regions).
export function groupByYear<T>(items: T[], getDate: (item: T) => string | undefined): YearGroup<T>[] {
  const byYear = new Map<number, T[]>();
  for (const it of items) {
    const d = getDate(it);
    const year = d && /^\d{4}/.test(d) ? Number(d.slice(0, 4)) : 0;
    const bucket = byYear.get(year) ?? [];
    bucket.push(it);
    byYear.set(year, bucket);
  }
  return [...byYear.entries()]
    .sort(([a], [b]) => b - a)
    .map(([year, list]) => ({year, items: list}));
}
