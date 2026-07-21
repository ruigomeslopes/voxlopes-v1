import {defineField, defineType} from 'sanity';

export const seo = defineType({
  name: 'seo',
  title: 'SEO',
  type: 'object',
  options: {collapsible: true, collapsed: true},
  fields: [
    defineField({
      name: 'metaTitle', title: 'Meta title', type: 'string',
      description: 'Overrides the page title in search/social. Leave empty to use the content title.',
      validation: (r) => r.max(70)
    }),
    defineField({
      name: 'metaDescription', title: 'Meta description', type: 'text', rows: 2,
      description: 'Overrides the description. Leave empty to use the excerpt/default.',
      validation: (r) => r.max(160)
    }),
    defineField({
      name: 'ogImage', title: 'Social share image', type: 'image',
      description: 'Overrides the auto-generated share image (1200×630 recommended).'
    })
  ]
});
