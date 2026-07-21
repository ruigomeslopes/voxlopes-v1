import {defineArrayMember, defineField} from 'sanity';

/** True when alt is missing or only whitespace. */
export function isBlank(alt: string | undefined): boolean {
  return !alt || alt.trim().length === 0;
}

const altField = defineField({
  name: 'alt',
  title: 'Alt text',
  type: 'string',
  description: 'Describe the image for screen readers. Required.',
  validation: (r) =>
    r.required().custom((value: string | undefined) =>
      isBlank(value) ? 'Alt text cannot be empty or whitespace only' : true
    )
});

const captionField = defineField({name: 'caption', title: 'Caption', type: 'string'});

interface ImageFieldOptions {
  name: string;
  title: string;
  caption?: boolean;
}

interface ImageMemberOptions {
  name?: string;
  title: string;
  caption?: boolean;
}

/** A single image field with hotspot + required non-blank alt (+ optional caption). */
export function imageWithAlt({name, title, caption = false}: ImageFieldOptions) {
  return defineField({
    name,
    title,
    type: 'image',
    options: {hotspot: true},
    fields: caption ? [altField, captionField] : [altField]
  });
}

/**
 * An array member image (for photos[]/screenshots[]/body images) with the same alt rule.
 * Omit `name` to keep the member's `_type` as the bare `image` (Portable Text body images
 * + gameMeta screenshots rely on this); pass it only where the schema already used a named
 * member (stadium/place `photo`).
 */
export function imageMemberWithAlt({name, title, caption = true}: ImageMemberOptions) {
  return defineArrayMember({
    ...(name ? {name} : {}),
    title,
    type: 'image',
    options: {hotspot: true},
    fields: caption ? [altField, captionField] : [altField]
  });
}
