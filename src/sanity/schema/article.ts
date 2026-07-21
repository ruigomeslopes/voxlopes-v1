import {defineArrayMember, defineField, defineType} from 'sanity';
import {imageWithAlt, imageMemberWithAlt} from './imageWithAlt';
import {articleSubtitle} from '../preview';

export const article = defineType({
  name: 'article',
  title: 'Article',
  type: 'document',
  fields: [
    defineField({name: 'title', title: 'Title', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'slug', title: 'Slug', type: 'slug', options: {source: 'title', maxLength: 96}, validation: (r) => r.required()}),
    defineField({name: 'category', title: 'Category', type: 'string', options: {list: ['futebol', 'livros', 'viagens', 'videojogos']}, validation: (r) => r.required()}),
    defineField({name: 'excerpt', title: 'Excerpt', type: 'text', rows: 3}),
    imageWithAlt({name: 'coverImage', title: 'Cover image', caption: false}),
    defineField({name: 'publishedAt', title: 'Published at', type: 'datetime', validation: (r) => r.required()}),
    defineField({
      name: 'body', title: 'Body', type: 'array',
      of: [
        defineArrayMember({type: 'block'}),
        imageMemberWithAlt({title: 'Image', caption: true})
      ]
    }),
    defineField({name: 'footballMeta', title: 'Football details', type: 'footballMeta', hidden: ({document}) => document?.category !== 'futebol'}),
    defineField({name: 'bookMeta', title: 'Book details', type: 'bookMeta', hidden: ({document}) => document?.category !== 'livros'}),
    defineField({name: 'gameMeta', title: 'Game details', type: 'gameMeta', hidden: ({document}) => document?.category !== 'videojogos'}),
    defineField({name: 'travelMeta', title: 'Travel details', type: 'travelMeta', hidden: ({document}) => document?.category !== 'viagens'}),
    defineField({name: 'seo', title: 'SEO', type: 'seo'})
  ],
  preview: {
    select: {title: 'title', category: 'category', language: 'language', media: 'coverImage'},
    prepare: ({title, category, language, media}) => ({
      title,
      subtitle: articleSubtitle(category, language),
      media
    })
  }
});
