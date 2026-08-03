import {defineType} from 'sanity';
import {imageWithAlt} from './imageWithAlt';

// Locale-neutral singleton (a photo doesn't need translating) — NOT registered
// in the documentInternationalization plugin. Exactly one document, enforced
// via a fixed documentId in structure.ts, not a per-locale list. Dedicated to
// the home page's "Quatro mundos" section rows — deliberately separate from
// each world's own featured-highlight photo (stadiumVisit/article picks),
// since these never appear on the thematic pages themselves.
export const homeGateway = defineType({
  name: 'homeGateway',
  title: 'Página Inicial · Fotos dos Mundos',
  type: 'document',
  fields: [
    imageWithAlt({name: 'futebolPhoto', title: 'Foto — Futebol'}),
    imageWithAlt({name: 'livrosPhoto', title: 'Foto — Livros'}),
    imageWithAlt({name: 'videojogosPhoto', title: 'Foto — Videojogos'}),
    imageWithAlt({name: 'viagensPhoto', title: 'Foto — Viagens'})
  ]
});
