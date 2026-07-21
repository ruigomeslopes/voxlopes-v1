import {readFileSync} from 'node:fs';
import {describe, expect, it} from 'vitest';
import {contrastRatio} from './contrast';

const css = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8');

/** Extracts `--name: #HEX;` declarations from the block for `selector`. */
function block(selector: string): Record<string, string> {
  const match = css.match(
    new RegExp(`${selector.replace(/[[\]().*+?^$\\]/g, '\\$&')}\\s*\\{([^}]*)\\}`)
  );
  if (!match) throw new Error(`No block for ${selector}`);
  const tokens: Record<string, string> = {};
  for (const m of match[1].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)) {
    tokens[m[1]] = m[2];
  }
  return tokens;
}

const light = block(':root');
const dark = block('.dark');
const NEUTRALS = ['bg', 'surface'] as const;
const ACCENTS = [
  'accent-default',
  'accent-livros',
  'accent-futebol',
  'accent-videojogos',
  'accent-viagens'
] as const;
const NEON_TEXT = [...ACCENTS, 'games-2'] as const;
const BOOK_STATUS = ['book-read', 'book-reading', 'book-wishlist'] as const;

describe.each([
  ['light', light],
  ['dark', dark]
])('%s mode', (_mode, t) => {
  it('defines all required tokens', () => {
    for (const name of [
      ...NEUTRALS,
      'surface-2',
      'border',
      'text',
      'text-muted',
      'text-faint',
      'error',
      'ok',
      'on-accent',
      'accent-lt',
      'games-2',
      ...ACCENTS,
      ...BOOK_STATUS
    ]) {
      expect(t[name], `--${name}`).toBeDefined();
    }
  });

  it.each(NEUTRALS)('text and text-muted reach 4.5:1 on %s', (surface) => {
    expect(contrastRatio(t.text, t[surface])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t['text-muted'], t[surface])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(NEUTRALS)('text-faint reaches 3:1 on %s', (surface) => {
    expect(contrastRatio(t['text-faint'], t[surface])).toBeGreaterThanOrEqual(3);
  });

  it.each(NEON_TEXT)('%s reaches 4.5:1 as text on bg and surface', (accent) => {
    for (const surface of NEUTRALS) {
      expect(
        contrastRatio(t[accent], t[surface]),
        `${accent} on ${surface}`
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(ACCENTS)('%s reaches 4.5:1 against on-accent (filled UI)', (accent) => {
    expect(contrastRatio(t[accent], t['on-accent'])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(BOOK_STATUS)('%s reaches 4.5:1 as text on bg and surface', (tok) => {
    for (const surface of NEUTRALS) {
      expect(contrastRatio(t[tok], t[surface]), `${tok} on ${surface}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});
