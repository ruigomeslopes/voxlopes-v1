import {CATEGORIES, isValidCategory, type Category} from './category';

// Per-theme sub-filter: the allowed values (the F3a status/subtype enums) and the
// i18n label namespace under `Article` (reuses the existing status/subtype keys).
export const SUB_FILTERS: Record<Category, {labelNs: string; values: readonly string[]}> = {
  livros: {labelNs: 'bookStatus', values: ['reading', 'read', 'wishlist']},
  videojogos: {labelNs: 'gameStatus', values: ['playing', 'finished', 'backlog']},
  viagens: {labelNs: 'travelStatus', values: ['done', 'wishlist']},
  futebol: {labelNs: 'footballSubtype', values: ['analysis', 'club', 'live']}
};

export type Filters = {category?: Category; status?: string};

export function parseFilters(params: {categoria?: string; estado?: string}): Filters {
  if (!isValidCategory(params.categoria)) return {};
  const category = params.categoria;
  const allowed = SUB_FILTERS[category].values;
  if (params.estado && allowed.includes(params.estado)) {
    return {category, status: params.estado};
  }
  return {category};
}

export {CATEGORIES};
