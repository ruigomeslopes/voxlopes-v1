import {defineField, defineType} from 'sanity';

export const footballMeta = defineType({
  name: 'footballMeta',
  title: 'Football details',
  type: 'object',
  fields: [
    defineField({name: 'subtype', title: 'Subtype', type: 'string', options: {list: ['analysis', 'club', 'live']}}),
    defineField({name: 'club', title: 'Club', type: 'string'})
  ]
});
