import {Link} from '@/i18n/navigation';
import type {ComponentProps} from 'react';

type Href = ComponentProps<typeof Link>['href'];

export type CounterItem = {key: string; count: number; label: string; href?: Href; tone?: string};

// Validated accent tokens (terracotta / green / purple). tokens.test.ts proves
// each reaches >=4.5:1 as text on --bg and --surface in both modes (ADR 008).
const TONES = [
  'text-accent-default border-accent-default',
  'text-accent-futebol border-accent-futebol',
  'text-accent-videojogos border-accent-videojogos'
];

/** Tone class for a slot, cycling through TONES by index. */
export const toneFor = (index: number) => TONES[index % TONES.length];

/**
 * Generic counter pills. When an item has `href`, it renders the clickable
 * variant (Link when count>0, disabled span when count===0). Otherwise a plain
 * non-clickable pill. The `counter-${key}` testid sits on the outer
 * interactive/visible element in both modes.
 */
export function CounterPills({testId, items}: {testId: string; items: CounterItem[]}) {
  return (
    <ul className="flex flex-wrap gap-3" data-testid={testId}>
      {items.map((item, index) => {
        const pillCls = `flex items-center gap-2 rounded-full border px-4 py-2 text-sm ${item.tone ?? toneFor(index)}`;
        const inner = (
          <>
            <span className="font-display text-lg">{item.count}</span> {item.label}
          </>
        );
        const pill = <span className={pillCls}>{inner}</span>;

        let content;
        if (item.href === undefined) {
          content = (
            <span data-testid={`counter-${item.key}`} className={pillCls}>
              {inner}
            </span>
          );
        } else if (item.count > 0) {
          content = (
            <Link data-testid={`counter-${item.key}`} href={item.href}>
              {pill}
            </Link>
          );
        } else {
          content = (
            <span data-testid={`counter-${item.key}`} aria-disabled className="opacity-50">
              {pill}
            </span>
          );
        }

        return <li key={item.key}>{content}</li>;
      })}
    </ul>
  );
}
