// src/components/Viagens/viagens.ts
import type {Capture} from '@/components/Videojogos/videojogos';
import type {Place} from '@/components/WorldMap/projection';

export type VisitedPlace = {
  name: string;
  country: string;
  lat: number;
  lng: number;
  status: 'visited' | 'wishlist';
  year?: number;
  rating?: number;
  highlight?: boolean;
  blurb?: string;
  visitedDate?: string;
  continent?: string;
  // Sanity image objects (asset ref + lqip + alt/caption); rendered via urlFor.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  photos?: any[];
};

// Map rich places → the minimal WorldMap Place shape (geo + status only).
export function placesToPins(places: VisitedPlace[]): Place[] {
  return places.map((p) => ({
    name: p.name, country: p.country, lat: p.lat, lng: p.lng, status: p.status, year: p.year
  }));
}

export type PlaceAggregate = {locais: number; paises: number; continentes: number; wishlist: number};

// Headline ledger stats over visited places only (wishlist counted separately).
export function aggregatePlaceStats(places: VisitedPlace[]): PlaceAggregate {
  const visited = places.filter((p) => p.status === 'visited');
  return {
    locais: visited.length,
    paises: new Set(visited.map((p) => p.country)).size,
    continentes: new Set(visited.map((p) => p.continent).filter(Boolean)).size,
    wishlist: places.filter((p) => p.status === 'wishlist').length
  };
}

// Em Destaque: hand-picked highlighted visited places (order preserved);
// fallback when none flagged = top-rated visited. Capped at `cap`.
export function pickFeatured(places: VisitedPlace[], cap = 6): VisitedPlace[] {
  const visited = places.filter((p) => p.status === 'visited');
  const flagged = visited.filter((p) => p.highlight === true);
  if (flagged.length) return flagged.slice(0, cap);
  return visited.slice().sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, cap);
}

// Flatten every visited place's photos into the shared Lightbox Capture shape.
// gameTitle = place name, platform = country (Lightbox HUD reads "Name · Country").
export function collectPlacePhotos(places: VisitedPlace[]): Capture[] {
  const out: Capture[] = [];
  for (const p of places) {
    if (p.status !== 'visited') continue;
    for (const photo of p.photos ?? []) {
      if (!photo) continue;
      out.push({
        image: photo,
        alt: photo.alt ?? p.name,
        caption: photo.caption,
        gameTitle: p.name,
        platform: p.country,
        slug: p.name
      });
    }
  }
  return out;
}

// Date string for timeline grouping: precise visitedDate, else Jan 1 of `year`.
export function placeDate(place: VisitedPlace): string | undefined {
  if (place.visitedDate) return place.visitedDate;
  return place.year != null ? `${place.year}-01-01` : undefined;
}
