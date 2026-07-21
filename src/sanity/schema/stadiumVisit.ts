// src/sanity/schema/stadiumVisit.ts
import {defineField, defineType} from 'sanity';
import {imageMemberWithAlt} from './imageWithAlt';
import {stadiumSubtitle} from '../preview';
import {StarRatingInput} from '../components/StarRatingInput';
import {StatusSwatchInput} from '../components/StatusSwatchInput';
import {MatchScoreInput} from '../components/MatchScoreInput';

// Locale-neutral: stadium/club names are language-independent (NOT in the i18n plugin).
export const stadiumVisit = defineType({
  name: 'stadiumVisit',
  title: 'Stadium visit',
  type: 'document',
  fields: [
    defineField({name: 'stadium', title: 'Stadium', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'club', title: 'Home club', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'city', title: 'City', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'country', title: 'Country', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'lat', title: 'Latitude', type: 'number', validation: (r) => r.required().min(-90).max(90)}),
    defineField({name: 'lng', title: 'Longitude', type: 'number', validation: (r) => r.required().min(-180).max(180)}),
    defineField({name: 'status', title: 'Status', type: 'string',
      options: {list: ['visited', 'wishlist'], statusScope: 'stadium'}, components: {input: StatusSwatchInput}, validation: (r) => r.required()}),
    defineField({name: 'visitedAt', title: 'Date visited', type: 'date'}),
    defineField({
      name: 'matchResult', title: 'Match result', type: 'object',
      components: {input: MatchScoreInput},
      fields: [
        defineField({name: 'home', title: 'Home team', type: 'string'}),
        defineField({name: 'away', title: 'Away team', type: 'string'}),
        defineField({name: 'homeScore', title: 'Home score', type: 'number'}),
        defineField({name: 'awayScore', title: 'Away score', type: 'number'}),
        defineField({name: 'competition', title: 'Competition', type: 'string'})
      ]
    }),
    defineField({name: 'capacity', title: 'Capacity', type: 'number'}),
    defineField({name: 'attendance', title: 'Attendance', type: 'number'}),
    defineField({name: 'rating', title: 'Groundhop rating (1–5)', type: 'number',
      validation: (r) => r.min(1).max(5), options: {max: 5}, components: {input: StarRatingInput}}),
    defineField({name: 'highlight', title: 'Highlight (Panteão)', type: 'boolean', initialValue: false}),
    defineField({
      name: 'photos', title: 'Photos', type: 'array',
      of: [imageMemberWithAlt({name: 'photo', title: 'Photo', caption: true})]
    })
  ],
  preview: {
    select: {title: 'stadium', club: 'club', country: 'country', visitedAt: 'visitedAt', media: 'photos.0'},
    prepare: ({title, club, country, visitedAt, media}) => ({
      title,
      subtitle: stadiumSubtitle(club, country, visitedAt),
      media
    })
  }
});
