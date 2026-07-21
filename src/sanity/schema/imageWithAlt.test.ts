import {describe, expect, it} from 'vitest';
import {isBlank} from './imageWithAlt';

describe('isBlank', () => {
  it('rejects undefined', () => expect(isBlank(undefined)).toBe(true));
  it('rejects empty string', () => expect(isBlank('')).toBe(true));
  it('rejects whitespace-only', () => expect(isBlank('   ')).toBe(true));
  it('accepts real text', () => expect(isBlank('Rui at the stadium')).toBe(false));
  it('accepts text with surrounding spaces', () => expect(isBlank('  hi  ')).toBe(false));
});
