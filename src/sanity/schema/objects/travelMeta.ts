import {defineField, defineType} from 'sanity';

export const travelMeta = defineType({
  name: 'travelMeta',
  title: 'Travel details',
  type: 'object',
  fields: [
    defineField({name: 'country', title: 'Country', type: 'string'}),
    defineField({name: 'status', title: 'Status', type: 'string', options: {list: ['done', 'wishlist']}})
  ]
});
