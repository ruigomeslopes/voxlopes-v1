export interface MatchResult {
  home?: string;
  away?: string;
  homeScore?: number;
  awayScore?: number;
  competition?: string;
}

/** Non-negative integer score, or undefined when not a number. */
export function clampScore(n: number | undefined): number | undefined {
  if (n === undefined || Number.isNaN(n)) return undefined;
  return Math.max(0, Math.floor(n));
}

/** "Home 2–1 Away" (EN-dash). Empty string when there is nothing to show. */
export function formatMatchLabel(m: MatchResult | undefined): string {
  if (!m) return '';
  const hasScore = typeof m.homeScore === 'number' && typeof m.awayScore === 'number';
  if (!hasScore && !m.home && !m.away) return '';
  const score = hasScore ? `${m.homeScore}–${m.awayScore}` : '';
  return [m.home, score, m.away].filter((p) => p && p.length > 0).join(' ');
}
