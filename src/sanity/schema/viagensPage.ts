// src/sanity/schema/viagensPage.ts
import {defineArrayMember, defineField, defineType} from 'sanity';

// Per-locale singleton: travel landing narrative + tagline.
export const viagensPage = defineType({
  name: 'viagensPage',
  title: 'Travel page',
  type: 'document',
  fields: [
    defineField({name: 'heading', title: 'Heading', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'intro', title: 'Intro', type: 'array', of: [defineArrayMember({type: 'block'})]}),
    defineField({name: 'tagline', title: 'Tagline', type: 'string'}),
    defineField({name: 'seo', title: 'SEO', type: 'seo'})
  ],
  preview: {select: {title: 'language'}, prepare: ({title}) => ({title: `Travel (${title ?? '—'})`})}
});
