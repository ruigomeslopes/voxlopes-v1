// src/sanity/schema/futebolPage.ts
import {defineArrayMember, defineField, defineType} from 'sanity';

// Per-locale singleton: football landing narrative + tagline.
export const futebolPage = defineType({
  name: 'futebolPage',
  title: 'Football page',
  type: 'document',
  fields: [
    defineField({name: 'heading', title: 'Heading', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'intro', title: 'Intro', type: 'array', of: [defineArrayMember({type: 'block'})]}),
    defineField({name: 'tagline', title: 'Tagline', type: 'string'}),
    defineField({name: 'seo', title: 'SEO', type: 'seo'})
  ],
  preview: {select: {title: 'language'}, prepare: ({title}) => ({title: `Football (${title ?? '—'})`})}
});
