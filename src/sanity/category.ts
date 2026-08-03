// Canonical world order, matching the sequence Rui's own hero narrative
// mentions them in — reused by the Dock and the home WorldGateway rows so
// neither can silently drift out of sync with the other.
export const CATEGORIES = ['livros', 'videojogos', 'futebol', 'viagens'] as const;
export type Category = (typeof CATEGORIES)[number];

export function isValidCategory(value: unknown): value is Category {
  return typeof value === 'string' && (CATEGORIES as readonly string[]).includes(value);
}

type CategoryMeta = {
  accentVar: string; // CSS var for the theme accent (badge tint only)
  labelKey: string; // key under the `Dock` namespace (reuses existing labels)
  segment: Category; // PT route segment (canonical internal pathname segment)
};

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  futebol: {accentVar: 'var(--accent-futebol)', labelKey: 'football', segment: 'futebol'},
  livros: {accentVar: 'var(--accent-livros)', labelKey: 'books', segment: 'livros'},
  viagens: {accentVar: 'var(--accent-viagens)', labelKey: 'travel', segment: 'viagens'},
  videojogos: {accentVar: 'var(--accent-videojogos)', labelKey: 'games', segment: 'videojogos'}
};

/** Href for the publications grid pre-filtered by a category (kills the repeated literal). */
export function pubHref(category: Category): {pathname: '/publicacoes'; query: {categoria: Category}} {
  return {pathname: '/publicacoes', query: {categoria: CATEGORY_META[category].segment}};
}
