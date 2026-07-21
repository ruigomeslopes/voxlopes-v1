import {defineArrayMember, defineField, defineType} from 'sanity';

// Per-locale singleton: books landing narrative + lamp prompt copy.
export const livrosPage = defineType({
  name: 'livrosPage',
  title: 'Books page',
  type: 'document',
  fields: [
    defineField({name: 'heading', title: 'Heading', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'intro', title: 'Intro', type: 'array', of: [defineArrayMember({type: 'block'})]}),
    defineField({name: 'lampPrompt', title: 'Lamp prompt (off state)', type: 'string'}),
    defineField({name: 'seo', title: 'SEO', type: 'seo'})
  ],
  preview: {select: {title: 'language'}, prepare: ({title}) => ({title: `Books (${title ?? '—'})`})}
});
