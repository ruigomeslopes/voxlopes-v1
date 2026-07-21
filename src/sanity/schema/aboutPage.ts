import {defineArrayMember, defineField, defineType} from 'sanity';
import {imageWithAlt} from './imageWithAlt';

// Per-locale singleton: bio narrative + hobbies + portrait.
export const aboutPage = defineType({
  name: 'aboutPage',
  title: 'About page',
  type: 'document',
  fields: [
    {...imageWithAlt({name: 'portrait', title: 'Portrait', caption: false}), validation: (r) => r.required()},
    defineField({name: 'narrative', title: 'Narrative', type: 'array', of: [defineArrayMember({type: 'block'})]}),
    defineField({
      name: 'hobbies', title: 'Hobbies', type: 'array',
      of: [defineArrayMember({type: 'object', name: 'hobby', fields: [
        defineField({name: 'label', title: 'Label', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'icon', title: 'Icon (emoji or name)', type: 'string'})
      ]})]
    }),
    defineField({name: 'seo', title: 'SEO', type: 'seo'})
  ],
  preview: {select: {title: 'language'}, prepare: ({title}) => ({title: `About (${title ?? '—'})`})}
});
