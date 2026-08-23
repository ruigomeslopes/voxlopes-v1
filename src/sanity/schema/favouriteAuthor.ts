import {defineField, defineType} from 'sanity';
import {imageWithAlt} from './imageWithAlt';

// Locale-neutral: an author's name/photo are language-independent. Scoped
// narrowly to "A Estante Dourada" (top-5 authors) — not a general author
// entity linked from books; bookMeta.author stays a plain string.
export const favouriteAuthor = defineType({
  name: 'favouriteAuthor',
  title: 'Favourite author',
  type: 'document',
  fields: [
    defineField({name: 'name', title: 'Name', type: 'string', validation: (r) => r.required()}),
    imageWithAlt({name: 'photo', title: 'Photo'}),
    defineField({name: 'order', title: 'Order (1–5)', type: 'number', validation: (r) => r.required().min(1).max(5)}),
    defineField({
      name: 'favouriteBookTitle',
      title: 'Favourite book title',
      type: 'string',
      description: 'Title of Rui\'s favourite book by this author — shown on hover over the author\'s photo.'
    })
  ],
  orderings: [
    {title: 'Order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]}
  ],
  preview: {
    select: {title: 'name', media: 'photo'},
    prepare: ({title, media}) => ({title, media})
  }
});
