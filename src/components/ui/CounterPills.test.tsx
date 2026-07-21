import {describe, expect, it, vi} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';

// `@/i18n/navigation` Link needs request context (createNavigation); mock it
// with a plain anchor so CounterPills can render in isolation.
vi.mock('@/i18n/navigation', () => ({
  Link: ({href, children, ...rest}: {href: unknown; children: React.ReactNode}) => {
    const path = typeof href === 'object' && href !== null ? (href as {pathname: string}).pathname : String(href);
    return (
      <a href={path} {...rest}>
        {children}
      </a>
    );
  }
}));

const {CounterPills, toneFor} = await import('./CounterPills');

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe('toneFor', () => {
  it('selects tone by index, cycling through the triplet', () => {
    expect(toneFor(0)).toBe('text-accent-default border-accent-default');
    expect(toneFor(1)).toBe('text-accent-futebol border-accent-futebol');
    expect(toneFor(2)).toBe('text-accent-videojogos border-accent-videojogos');
    expect(toneFor(3)).toBe(toneFor(0));
  });
});

describe('CounterPills', () => {
  it('renders the container testid', () => {
    const out = html(<CounterPills testId="book-counters" items={[]} />);
    expect(out).toContain('data-testid="book-counters"');
  });

  it('applies tone by slot index', () => {
    const out = html(
      <CounterPills
        testId="c"
        items={[
          {key: 'a', count: 1, label: 'A'},
          {key: 'b', count: 1, label: 'B'},
          {key: 'd', count: 1, label: 'D'}
        ]}
      />
    );
    expect(out).toContain('text-accent-default border-accent-default');
    expect(out).toContain('text-accent-futebol border-accent-futebol');
    expect(out).toContain('text-accent-videojogos border-accent-videojogos');
  });

  it('clickable: renders a link when count>0', () => {
    const out = html(
      <CounterPills
        testId="c"
        items={[{key: 'read', count: 5, label: 'Read', href: {pathname: '/publicacoes'}}]}
      />
    );
    expect(out).toContain('<a');
    expect(out).toContain('data-testid="counter-read"');
    expect(out).not.toContain('aria-disabled');
  });

  it('clickable: renders a disabled span when count===0', () => {
    const out = html(
      <CounterPills
        testId="c"
        items={[{key: 'read', count: 0, label: 'Read', href: {pathname: '/publicacoes'}}]}
      />
    );
    expect(out).not.toContain('<a');
    expect(out).toContain('data-testid="counter-read"');
    expect(out).toContain('aria-disabled');
    expect(out).toContain('opacity-50');
  });

  it('non-clickable: renders a plain pill with testid on the pill', () => {
    const out = html(
      <CounterPills testId="c" items={[{key: 'places', count: 3, label: 'Places'}]} />
    );
    expect(out).not.toContain('<a');
    expect(out).not.toContain('aria-disabled');
    expect(out).toContain('data-testid="counter-places"');
    // testid sits directly on the pill span (carries the tone classes)
    expect(out).toContain('data-testid="counter-places" class="flex items-center gap-2 rounded-full border px-4 py-2 text-sm text-accent-default border-accent-default"');
  });
});
