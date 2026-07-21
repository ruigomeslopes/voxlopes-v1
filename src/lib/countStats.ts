// src/lib/countStats.ts
// Shared counter helper: visited count, wishlist count, distinct countries among VISITED.
export type CountStats = {visited: number; wishlist: number; countries: number};

export function countStats<T extends {status: 'visited' | 'wishlist'; country: string}>(
  items: T[]
): CountStats {
  const visited = items.filter((i) => i.status === 'visited');
  const wishlist = items.filter((i) => i.status === 'wishlist');
  const countries = new Set(visited.map((i) => i.country)).size;
  return {visited: visited.length, wishlist: wishlist.length, countries};
}
