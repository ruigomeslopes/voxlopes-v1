// src/components/Videojogos/videojogos.ts
export type GameStatus = 'playing' | 'finished' | 'backlog';
export type GameCompletion = 'none' | 'completed' | 'platinum';

export type GameCard = {
  slug: string;
  title: string;
  rating?: number;
  publishedAt?: string;
  platforms?: string[];
  status?: GameStatus;
  completion?: GameCompletion;
  hallOfFame?: boolean;
  hoursPlayed?: number;
  // Sanity image refs; rendered via urlFor. Shapes aren't needed by the helpers.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  coverImage?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  screenshots?: any[];
};

export type Capture = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  image: any; // Sanity image object (has asset ref + lqip)
  alt: string;
  caption?: string;
  gameTitle: string;
  platform?: string;
  slug: string;
};

export type GameStats = Record<GameStatus, number>;

export type Spotlight = {mode: 'playing' | 'backlog' | 'empty'; game?: GameCard};

const STATUSES: GameStatus[] = ['playing', 'finished', 'backlog'];

function isStatus(s: GameStatus | undefined): s is GameStatus {
  return !!s && STATUSES.includes(s);
}

// Split a (publishedAt-desc) game list into status buckets, preserving order.
export function splitByStatus(games: GameCard[]): Record<GameStatus, GameCard[]> {
  const out: Record<GameStatus, GameCard[]> = {playing: [], finished: [], backlog: []};
  for (const g of games) {
    if (isStatus(g.status)) out[g.status].push(g);
  }
  return out;
}

// Per-status counts.
export function countByStatus(games: GameCard[]): GameStats {
  const stats: GameStats = {playing: 0, finished: 0, backlog: 0};
  for (const g of games) {
    if (isStatus(g.status)) stats[g.status] += 1;
  }
  return stats;
}

// Spotlight prefers a currently-playing game; else the next backlog game; else empty.
export function pickSpotlight(playing: GameCard[], backlog: GameCard[]): Spotlight {
  if (playing.length) return {mode: 'playing', game: playing[0]};
  if (backlog.length) return {mode: 'backlog', game: backlog[0]};
  return {mode: 'empty'};
}

export type GameAggregate = {finished: number; platinums: number; hours: number; backlog: number};

// Hall of Fame: hand-picked games (hallOfFame === true) preserving order;
// fallback when none flagged = top-rated finished games sorted by rating desc, capped at 6.
export function pickHallOfFame(games: GameCard[]): GameCard[] {
  const flagged = games.filter((g) => g.hallOfFame === true);
  if (flagged.length) return flagged;
  return games
    .filter((g) => g.status === 'finished')
    .slice()
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    .slice(0, 6);
}

// Aggregate stats for the odometer band.
export function aggregateStats(games: GameCard[]): GameAggregate {
  return games.reduce<GameAggregate>(
    (acc, g) => ({
      finished: acc.finished + (g.status === 'finished' ? 1 : 0),
      platinums: acc.platinums + (g.completion === 'platinum' ? 1 : 0),
      hours: acc.hours + (g.hoursPlayed ?? 0),
      backlog: acc.backlog + (g.status === 'backlog' ? 1 : 0)
    }),
    {finished: 0, platinums: 0, hours: 0, backlog: 0}
  );
}

// Flatten every game's screenshots into a single capture list for the Lab.
export function collectCaptures(games: GameCard[]): Capture[] {
  const out: Capture[] = [];
  for (const g of games) {
    for (const shot of g.screenshots ?? []) {
      if (!shot) continue;
      out.push({
        image: shot,
        alt: shot.alt ?? g.title,
        caption: shot.caption,
        gameTitle: g.title,
        platform: g.platforms?.[0],
        slug: g.slug
      });
    }
  }
  return out;
}
