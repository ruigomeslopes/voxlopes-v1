// src/components/Futebol/futebol.ts
import type {Capture} from '@/components/Videojogos/videojogos';
import type {Place} from '@/components/WorldMap/projection';

export type MatchResult = {
  home?: string;
  away?: string;
  homeScore?: number;
  awayScore?: number;
  competition?: string;
};

export type StadiumVisit = {
  stadium: string;
  club: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  visitedAt?: string;
  status: 'visited' | 'wishlist';
  matchResult?: MatchResult;
  capacity?: number;
  attendance?: number;
  rating?: number;
  highlight?: boolean;
  // Sanity image objects (asset ref + lqip + alt/caption); rendered via urlFor.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  photos?: any[];
};

// Map visits → WorldMap Place. Name carries the club so the existing hover
// label ("name (year)") reads "Stadium · Club (year)" with no map change.
export function visitsToPlaces(visits: StadiumVisit[]): Place[] {
  return visits.map((v) => ({
    name: v.club ? `${v.stadium} · ${v.club}` : v.stadium,
    country: v.country,
    lat: v.lat,
    lng: v.lng,
    status: v.status,
    year: v.visitedAt ? new Date(v.visitedAt).getFullYear() : undefined
  }));
}

export type StadiumAggregate = {stadiums: number; countries: number; matches: number; goals: number};

// Headline scoreboard stats over visited stadiums only.
export function aggregateStadiumStats(visits: StadiumVisit[]): StadiumAggregate {
  const visited = visits.filter((v) => v.status === 'visited');
  let matches = 0;
  let goals = 0;
  for (const v of visited) {
    if (v.matchResult) {
      matches += 1;
      goals += (v.matchResult.homeScore ?? 0) + (v.matchResult.awayScore ?? 0);
    }
  }
  return {
    stadiums: visited.length,
    countries: new Set(visited.map((v) => v.country)).size,
    matches,
    goals
  };
}

// Panteão: hand-picked highlighted visited stadiums (order preserved);
// fallback when none flagged = top-rated visited, capped at 6.
export function pickPanteao(visits: StadiumVisit[]): StadiumVisit[] {
  const visited = visits.filter((v) => v.status === 'visited');
  const flagged = visited.filter((v) => v.highlight === true);
  if (flagged.length) return flagged;
  return visited.slice().sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 6);
}

// Flatten every visited stadium's photos into the shared Lightbox Capture shape.
// gameTitle = stadium, platform = club (Lightbox HUD reads "Stadium · Club").
export function collectStadiumPhotos(visits: StadiumVisit[]): Capture[] {
  const out: Capture[] = [];
  for (const v of visits) {
    if (v.status !== 'visited') continue;
    for (const photo of v.photos ?? []) {
      if (!photo) continue;
      out.push({
        image: photo,
        alt: photo.alt ?? `${v.stadium} — ${v.club}`,
        caption: photo.caption,
        gameTitle: v.stadium,
        platform: v.club,
        slug: v.stadium
      });
    }
  }
  return out;
}

// "Home H–A Away" for the timeline/hero; undefined when no result.
export function formatMatch(m?: MatchResult): string | undefined {
  if (!m) return undefined;
  return `${m.home ?? ''} ${m.homeScore ?? 0}–${m.awayScore ?? 0} ${m.away ?? ''}`.trim();
}
