import {describe, expect, test} from 'vitest';
import {SUB_FILTERS, parseFilters} from './filters';
import {CATEGORIES} from './category';

describe('SUB_FILTERS', () => {
  test('has an entry with values + labelNs for every category', () => {
    for (const c of CATEGORIES) {
      expect(SUB_FILTERS[c].values.length).toBeGreaterThan(0);
      expect(typeof SUB_FILTERS[c].labelNs).toBe('string');
    }
  });
});

describe('parseFilters', () => {
  test('no params → Geral (empty)', () => {
    expect(parseFilters({})).toEqual({});
  });
  test('valid category', () => {
    expect(parseFilters({categoria: 'livros'})).toEqual({category: 'livros'});
  });
  test('valid category + valid status', () => {
    expect(parseFilters({categoria: 'livros', estado: 'read'})).toEqual({category: 'livros', status: 'read'});
  });
  test('invalid category → Geral', () => {
    expect(parseFilters({categoria: 'musica', estado: 'read'})).toEqual({});
  });
  test('status without category → ignored', () => {
    expect(parseFilters({estado: 'read'})).toEqual({});
  });
  test('cross-theme status → ignored, category kept', () => {
    expect(parseFilters({categoria: 'livros', estado: 'playing'})).toEqual({category: 'livros'});
  });
});
