const CATEGORY_LABEL: Record<string, string> = {
  futebol: 'Futebol',
  livros: 'Livros',
  viagens: 'Viagens',
  videojogos: 'Videojogos'
};

const LANG_LABEL: Record<string, string> = {pt: 'PT', en: 'EN'};

/** Join non-empty parts with ' · '. */
function join(parts: Array<string | undefined>): string {
  return parts.filter((p): p is string => !!p && p.length > 0).join(' · ');
}

function isoYear(date: string | undefined): string | undefined {
  if (!date) return undefined;
  // Read the leading YYYY directly to avoid timezone roll-back (repo convention, see groupByYear).
  const match = /^(\d{4})/.exec(date);
  return match ? match[1] : undefined;
}

export function langLabel(lang: string | undefined): string {
  return (lang && LANG_LABEL[lang]) || '';
}

export function articleSubtitle(category: string | undefined, lang: string | undefined): string {
  const cat = category ? CATEGORY_LABEL[category] ?? category : undefined;
  return join([cat, langLabel(lang)]);
}

export function stadiumSubtitle(
  club: string | undefined,
  country: string | undefined,
  visitedAt: string | undefined
): string {
  const year = isoYear(visitedAt);
  const place = join([club, country]);
  return year ? `${place} (${year})` : place;
}

export function placeSubtitle(country: string | undefined, status: string | undefined): string {
  return join([country, status]);
}
