import {defineField, defineType} from 'sanity';
import {StarRatingInput} from '../../components/StarRatingInput';
import {StatusSwatchInput} from '../../components/StatusSwatchInput';

export const bookMeta = defineType({
  name: 'bookMeta',
  title: 'Book details',
  type: 'object',
  fields: [
    defineField({name: 'author', title: 'Author', type: 'string'}),
    defineField({name: 'rating', title: 'Rating (0–5)', type: 'number', validation: (r) => r.min(0).max(5), options: {max: 5}, components: {input: StarRatingInput}}),
    defineField({name: 'status', title: 'Status', type: 'string', options: {list: ['reading', 'read', 'wishlist'], statusScope: 'book'}, components: {input: StatusSwatchInput}}),
    defineField({name: 'pages', title: 'Pages', type: 'number', validation: (r) => r.min(0)}),
    defineField({name: 'currentPage', title: 'Current page (while reading)', type: 'number', validation: (r) => r.min(0)}),
    defineField({name: 'finishedDate', title: 'Finished on', type: 'date'}),
    defineField({name: 'favourite', title: 'Favourite (shelf)', type: 'boolean', initialValue: false}),
    defineField({name: 'quote', title: 'Highlighted quote', type: 'text', rows: 3}),
    defineField({name: 'genre', title: 'Genre', type: 'string'})
  ]
});
