import {defineField, defineType} from 'sanity';
import {imageMemberWithAlt} from './imageWithAlt';
import {placeSubtitle} from '../preview';
import {StarRatingInput} from '../components/StarRatingInput';
import {StatusSwatchInput} from '../components/StatusSwatchInput';

// Locale-neutral: place names are language-independent (NOT in the i18n plugin).
export const visitedPlace = defineType({
  name: 'visitedPlace',
  title: 'Visited place',
  type: 'document',
  fields: [
    defineField({name: 'name', title: 'Name', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'country', title: 'Country', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'lat', title: 'Latitude', type: 'number', validation: (r) => r.required().min(-90).max(90)}),
    defineField({name: 'lng', title: 'Longitude', type: 'number', validation: (r) => r.required().min(-180).max(180)}),
    defineField({name: 'status', title: 'Status', type: 'string',
      options: {list: ['visited', 'wishlist'], statusScope: 'place'}, components: {input: StatusSwatchInput}, validation: (r) => r.required()}),
    defineField({name: 'year', title: 'Year visited', type: 'number'}),
    defineField({name: 'visitedDate', title: 'Date visited', type: 'date'}),
    defineField({name: 'continent', title: 'Continent', type: 'string',
      options: {list: ['Europa', 'Ásia', 'África', 'América do Norte', 'América do Sul', 'Oceânia', 'Antártida']}}),
    defineField({name: 'rating', title: 'Rating (1–5)', type: 'number', validation: (r) => r.min(1).max(5), options: {max: 5}, components: {input: StarRatingInput}}),
    defineField({name: 'highlight', title: 'Highlight (Em Destaque)', type: 'boolean', initialValue: false}),
    defineField({name: 'blurb', title: 'Blurb', type: 'text', rows: 3}),
    defineField({
      name: 'photos', title: 'Photos', type: 'array',
      of: [imageMemberWithAlt({name: 'photo', title: 'Photo', caption: true})]
    })
  ],
  preview: {
    select: {title: 'name', country: 'country', status: 'status', media: 'photos.0'},
    prepare: ({title, country, status, media}) => ({
      title,
      subtitle: placeSubtitle(country, status),
      media
    })
  }
});
