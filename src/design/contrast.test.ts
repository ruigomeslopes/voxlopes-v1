import {describe, expect, it} from 'vitest';
import {contrastRatio, relativeLuminance} from './contrast';

describe('relativeLuminance', () => {
  it('is 0 for black and 1 for white', () => {
    expect(relativeLuminance('#000000')).toBe(0);
    expect(relativeLuminance('#FFFFFF')).toBeCloseTo(1, 5);
  });

  it('rejects malformed input', () => {
    expect(() => relativeLuminance('#FFF')).toThrow('Expected #RRGGBB hex');
  });
});

describe('contrastRatio', () => {
  it('is 21 for black on white', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
  });

  it('is symmetric', () => {
    expect(contrastRatio('#994532', '#FCF8F7')).toBe(
      contrastRatio('#FCF8F7', '#994532')
    );
  });

  it('matches the known WCAG value for #777777 on white', () => {
    expect(contrastRatio('#777777', '#FFFFFF')).toBeCloseTo(4.48, 2);
  });
});
