import {describe, expect, it} from 'vitest';
import {wrapIndex} from './Lightbox';

describe('wrapIndex', () => {
  it('advances forward and wraps past the end', () => {
    expect(wrapIndex(0, 1, 3)).toBe(1);
    expect(wrapIndex(2, 1, 3)).toBe(0);
  });
  it('goes backward and wraps before the start', () => {
    expect(wrapIndex(0, -1, 3)).toBe(2);
    expect(wrapIndex(1, -1, 3)).toBe(0);
  });
  it('is a no-op for an empty list', () => {
    expect(wrapIndex(0, 1, 0)).toBe(0);
  });
});
