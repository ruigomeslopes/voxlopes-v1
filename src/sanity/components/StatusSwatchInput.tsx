import {Button, Flex} from '@sanity/ui';
import {set, unset, type StringInputProps} from 'sanity';
import {statusOptions, type StatusScope} from './statusSwatch.logic';

declare module '@sanity/types' {
  interface StringOptions {
    statusScope?: StatusScope;
  }
}

/** Colour-chip radio group for a status string. Scope comes from schemaType.options.statusScope. */
export function StatusSwatchInput(props: StringInputProps) {
  const {value, onChange, schemaType, elementProps} = props;
  const scope = (schemaType.options?.statusScope ?? 'book') as StatusScope;

  return (
    <Flex role="group" aria-label={schemaType.title ?? 'Status'} gap={2} wrap="wrap" {...elementProps}>
      {statusOptions(scope).map((opt) => {
        const selected = opt.value === value;
        return (
          <Button
            key={opt.value}
            mode={selected ? 'default' : 'ghost'}
            text={opt.label}
            aria-pressed={selected}
            onClick={() => onChange(selected ? unset() : set(opt.value))}
            style={{borderLeft: `6px solid ${opt.color}`}}
          />
        );
      })}
    </Flex>
  );
}
