import type {StructureResolver} from 'sanity/structure';

const PAGE_SINGLETONS: Array<[type: string, title: string]> = [
  ['aboutPage', 'Sobre (/eu)'],
  ['cv', 'CV'],
  ['livrosPage', 'Livros'],
  ['futebolPage', 'Futebol'],
  ['videojogosPage', 'Videojogos'],
  ['viagensPage', 'Viagens']
];

const CONTENT_TYPES: Array<[type: string, title: string]> = [
  ['article', 'Articles'],
  ['stadiumVisit', 'Stadiums'],
  ['visitedPlace', 'Places'],
  ['favouriteAuthor', 'Favourite authors']
];

/** Two-group desk: Pages (i18n singletons) and Content (collections). */
export const structure: StructureResolver = (S) =>
  S.list()
    .title('voxlopes')
    .items([
      S.listItem()
        .title('Pages')
        .child(
          S.list()
            .title('Pages')
            .items([
              ...PAGE_SINGLETONS.map(([type, title]) =>
                S.documentTypeListItem(type).title(title)
              ),
              S.listItem()
                .title('Página Inicial · Fotos')
                .child(S.document().schemaType('homeGateway').documentId('homeGateway'))
            ])
        ),
      S.divider(),
      S.listItem()
        .title('Content')
        .child(
          S.list()
            .title('Content')
            .items(CONTENT_TYPES.map(([type, title]) =>
              S.documentTypeListItem(type).title(title)
            ))
        )
    ]);
