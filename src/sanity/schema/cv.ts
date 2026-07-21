import {defineArrayMember, defineField, defineType} from 'sanity';

const dated = (name: string, title: string, extra: ReturnType<typeof defineField>[]) =>
  defineArrayMember({
    type: 'object',
    name,
    title,
    fields: [
      ...extra,
      defineField({name: 'start', title: 'Start', type: 'string'}),
      defineField({name: 'end', title: 'End', type: 'string'}),
      defineField({name: 'description', title: 'Description', type: 'text', rows: 3})
    ]
  });

// CV is a per-locale singleton (one doc per language via the i18n plugin).
// PRIVACY: deliberately NO email / phone / address fields — contact is via the dock modal only.
export const cv = defineType({
  name: 'cv',
  title: 'CV',
  type: 'document',
  fields: [
    defineField({name: 'pdfFile', title: 'Official CV (PDF)', type: 'file', options: {accept: 'application/pdf'}}),
    defineField({
      name: 'experience', title: 'Experience', type: 'array',
      of: [dated('experienceItem', 'Experience item', [
        defineField({name: 'company', title: 'Company', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'role', title: 'Role', type: 'string', validation: (r) => r.required()})
      ])]
    }),
    defineField({
      name: 'education', title: 'Education', type: 'array',
      of: [dated('educationItem', 'Education item', [
        defineField({name: 'institution', title: 'Institution', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'course', title: 'Course', type: 'string', validation: (r) => r.required()})
      ])]
    }),
    defineField({
      name: 'certificates', title: 'Certificates', type: 'array',
      of: [defineArrayMember({type: 'object', name: 'certificate', fields: [
        defineField({name: 'name', title: 'Name', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'issuer', title: 'Issuer', type: 'string'}),
        defineField({name: 'year', title: 'Year', type: 'string'})
      ]})]
    }),
    defineField({
      name: 'skills', title: 'Skills', type: 'array',
      of: [defineArrayMember({type: 'object', name: 'skill', fields: [
        defineField({name: 'label', title: 'Label', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'group', title: 'Group', type: 'string'})
      ]})]
    }),
    defineField({
      name: 'languages', title: 'Languages', type: 'array',
      of: [defineArrayMember({type: 'object', name: 'language', fields: [
        defineField({name: 'name', title: 'Name', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'level', title: 'Level', type: 'string',
          options: {list: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'native']}, validation: (r) => r.required()})
      ]})]
    }),
    defineField({
      name: 'awards', title: 'Awards', type: 'array',
      of: [defineArrayMember({type: 'object', name: 'award', fields: [
        defineField({name: 'name', title: 'Name', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'year', title: 'Year', type: 'string'}),
        defineField({name: 'description', title: 'Description', type: 'text', rows: 2})
      ]})]
    }),
    defineField({
      name: 'volunteering', title: 'Volunteering', type: 'array',
      of: [dated('volunteeringItem', 'Volunteering item', [
        defineField({name: 'org', title: 'Organisation', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'role', title: 'Role', type: 'string'})
      ])]
    }),
    defineField({name: 'seo', title: 'SEO', type: 'seo'})
  ],
  preview: {select: {title: 'language'}, prepare: ({title}) => ({title: `CV (${title ?? '—'})`})}
});
