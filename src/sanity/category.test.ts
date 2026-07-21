import {describe, expect, test} from 'vitest';
import {CATEGORIES, CATEGORY_META, isValidCategory, pubHref} from './category';

describe('isValidCategory', () => {
  test('accepts the four categories', () => {
    for (const c of CATEGORIES) expect(isValidCategory(c)).toBe(true);
  });
  test('rejects unknown values', () => {
    expect(isValidCategory('musica')).toBe(false);
    expect(isValidCategory('')).toBe(false);
    expect(isValidCategory(undefined)).toBe(false);
  });
});

describe('CATEGORY_META', () => {
  test('has an entry for every category with the required fields', () => {
    for (const c of CATEGORIES) {
      const m = CATEGORY_META[c];
      expect(m.accentVar).toMatch(/^var\(--accent-/);
      expect(typeof m.labelKey).toBe('string');
      expect(m.segment).toBe(c);
    }
  });
});

describe('pubHref', () => {
  test('maps a category to the publications grid pre-filtered by its segment', () => {
    expect(pubHref('futebol')).toEqual({pathname: '/publicacoes', query: {categoria: 'futebol'}});
    expect(pubHref('livros')).toEqual({pathname: '/publicacoes', query: {categoria: 'livros'}});
    expect(pubHref('viagens')).toEqual({pathname: '/publicacoes', query: {categoria: 'viagens'}});
    expect(pubHref('videojogos')).toEqual({pathname: '/publicacoes', query: {categoria: 'videojogos'}});
  });
});
