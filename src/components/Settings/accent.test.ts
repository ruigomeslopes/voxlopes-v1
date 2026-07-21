import {afterEach, beforeAll, describe, expect, test} from 'vitest';
import {ACCENTS, isAccent, readAccent, writeAccent, ACCENT_STORAGE_KEY} from './accent';

beforeAll(() => {
  if (typeof localStorage === 'undefined') {
    const store = new Map<string, string>();
    // @ts-expect-error minimal stub for the Node test env
    globalThis.localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
      clear: () => store.clear()
    };
  }
});

afterEach(() => localStorage.clear());

describe('isAccent', () => {
  test('accepts known ids', () => {
    for (const id of ACCENTS) expect(isAccent(id)).toBe(true);
  });
  test('rejects unknown values', () => {
    expect(isAccent('purple')).toBe(false);
    expect(isAccent('')).toBe(false);
    expect(isAccent(null)).toBe(false);
    expect(isAccent(undefined)).toBe(false);
  });
});

describe('readAccent', () => {
  test('returns null when nothing stored', () => {
    expect(readAccent()).toBeNull();
  });
  test('returns a stored valid accent', () => {
    localStorage.setItem(ACCENT_STORAGE_KEY, 'futebol');
    expect(readAccent()).toBe('futebol');
  });
  test('returns null for stored garbage', () => {
    localStorage.setItem(ACCENT_STORAGE_KEY, 'nonsense');
    expect(readAccent()).toBeNull();
  });
});

describe('writeAccent', () => {
  test('persists a valid accent', () => {
    writeAccent('livros');
    expect(localStorage.getItem(ACCENT_STORAGE_KEY)).toBe('livros');
  });
});
