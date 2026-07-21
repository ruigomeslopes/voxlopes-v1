import {defineField, defineType} from 'sanity';
import {imageMemberWithAlt} from '../imageWithAlt';
import {StarRatingInput} from '../../components/StarRatingInput';
import {StatusSwatchInput} from '../../components/StatusSwatchInput';

export const gameMeta = defineType({
  name: 'gameMeta',
  title: 'Game details',
  type: 'object',
  fields: [
    defineField({name: 'platforms', title: 'Platforms', type: 'array', of: [{type: 'string'}]}),
    defineField({name: 'rating', title: 'Rating (0–10)', type: 'number', validation: (r) => r.min(0).max(10), options: {max: 10}, components: {input: StarRatingInput}}),
    defineField({name: 'status', title: 'Status', type: 'string', options: {list: ['playing', 'finished', 'backlog'], statusScope: 'game'}, components: {input: StatusSwatchInput}}),
    defineField({
      name: 'completion', title: 'Completion', type: 'string',
      options: {list: ['none', 'completed', 'platinum']}, initialValue: 'none'
    }),
    defineField({name: 'hallOfFame', title: 'Hall of Fame', type: 'boolean', initialValue: false}),
    defineField({name: 'hoursPlayed', title: 'Hours played', type: 'number', validation: (r) => r.min(0)}),
    defineField({
      name: 'screenshots', title: 'Screenshots', type: 'array',
      of: [imageMemberWithAlt({title: 'Screenshot', caption: true})]
    })
  ]
});
