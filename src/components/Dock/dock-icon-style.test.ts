import {describe, expect, test} from 'vitest';
import {activeCategoryFromPathname} from './dock-icon-style';

describe('activeCategoryFromPathname', () => {
  test('matches the exact segment', () => expect(activeCategoryFromPathname('/livros')).toBe('livros'));
  test('matches a sub-path', () =>
    expect(activeCategoryFromPathname('/livros/uma-breve-historia-do-tempo')).toBe('livros'));
  test('does not false-positive on a longer segment sharing the prefix', () =>
    expect(activeCategoryFromPathname('/livros-antigos')).toBeUndefined());
  test('non-world page has no active category', () => expect(activeCategoryFromPathname('/cv')).toBeUndefined());
  test('home has no active category', () => expect(activeCategoryFromPathname('/')).toBeUndefined());
});
