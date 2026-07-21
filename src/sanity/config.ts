import {defineConfig} from 'sanity';
import {structureTool} from 'sanity/structure';
import {documentInternationalization} from '@sanity/document-internationalization';
import {schemaTypes} from './schema';
import {structure} from './structure';

export default defineConfig({
  title: 'voxlopes',
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? 'placeholder',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production',
  basePath: '/studio',
  plugins: [
    structureTool({structure}),
    documentInternationalization({
      supportedLanguages: [
        {id: 'pt', title: 'Português'},
        {id: 'en', title: 'English'}
      ],
      // Keep in sync with the desk groups in ./structure.ts (PAGE_SINGLETONS + article).
      schemaTypes: ['article', 'cv', 'aboutPage', 'livrosPage', 'futebolPage', 'videojogosPage', 'viagensPage']
    })
  ],
  schema: {types: schemaTypes}
});
