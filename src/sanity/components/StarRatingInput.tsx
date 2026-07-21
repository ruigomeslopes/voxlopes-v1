import {Button, Flex} from '@sanity/ui';
import {set, unset, type NumberInputProps} from 'sanity';
import {nextValue, starFill} from './starRating.logic';

// Allow `options: {max}` on number fields (read by StarRatingInput below).
declare module '@sanity/types' {
  interface NumberOptions {
    max?: number;
  }
}

/** Click-stars number input. Reads max from schemaType.options.max (default 5). */
export function StarRatingInput(props: NumberInputProps) {
  const {value, onChange, schemaType, elementProps} = props;
  const max = schemaType.options?.max ?? 5;
  const fill = starFill(value, max);

  return (
    <Flex role="group" aria-label={schemaType.title ?? 'Rating'} gap={1} align="center" {...elementProps}>
      {fill.map((filled, i) => {
        const star = i + 1;
        return (
          <Button
            key={star}
            mode="bleed"
            padding={1}
            aria-label={`${star} / ${max}`}
            text={filled ? '★' : '☆'}
            onClick={() => {
              const next = nextValue(star, value);
              onChange(next === undefined ? unset() : set(next));
            }}
          />
        );
      })}
    </Flex>
  );
}
