import {describe, expect, it} from 'vitest';
import {articleSubtitle, placeSubtitle, stadiumSubtitle, langLabel} from './preview';

describe('langLabel', () => {
  it('maps known locales', () => {
    expect(langLabel('pt')).toBe('PT');
    expect(langLabel('en')).toBe('EN');
  });
  it('falls back to empty for unknown', () => expect(langLabel(undefined)).toBe(''));
});

describe('articleSubtitle', () => {
  it('combines category label and language', () =>
    expect(articleSubtitle('livros', 'pt')).toBe('Livros · PT'));
  it('handles missing language', () =>
    expect(articleSubtitle('futebol', undefined)).toBe('Futebol'));
  it('handles missing category', () =>
    expect(articleSubtitle(undefined, 'en')).toBe('EN'));
  it('falls back to the raw category when unmapped', () =>
    expect(articleSubtitle('unmapped', 'pt')).toBe('unmapped · PT'));
});

describe('stadiumSubtitle', () => {
  it('combines club, country, year', () =>
    expect(stadiumSubtitle('SL Benfica', 'Portugal', '2024-05-01')).toBe('SL Benfica · Portugal (2024)'));
  it('omits year when no date', () =>
    expect(stadiumSubtitle('SL Benfica', 'Portugal', undefined)).toBe('SL Benfica · Portugal'));
  it('handles missing club', () =>
    expect(stadiumSubtitle(undefined, 'Spain', undefined)).toBe('Spain'));
});

describe('placeSubtitle', () => {
  it('combines country and status', () =>
    expect(placeSubtitle('Japan', 'visited')).toBe('Japan · visited'));
  it('handles missing country', () =>
    expect(placeSubtitle(undefined, 'wishlist')).toBe('wishlist'));
});
