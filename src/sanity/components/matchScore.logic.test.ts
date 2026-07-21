import {describe, expect, it} from 'vitest';
import {clampScore, formatMatchLabel} from './matchScore.logic';

describe('clampScore', () => {
  it('keeps non-negative integers', () => expect(clampScore(3)).toBe(3));
  it('floors negatives to 0', () => expect(clampScore(-2)).toBe(0));
  it('rounds down decimals', () => expect(clampScore(2.7)).toBe(2));
  it('returns undefined for NaN', () => expect(clampScore(Number.NaN)).toBeUndefined());
  it('returns undefined for undefined', () => expect(clampScore(undefined)).toBeUndefined());
});

describe('formatMatchLabel', () => {
  it('formats a full result', () =>
    expect(formatMatchLabel({home: 'Benfica', away: 'Porto', homeScore: 2, awayScore: 1})).toBe('Benfica 2–1 Porto'));
  it('handles missing names', () =>
    expect(formatMatchLabel({homeScore: 0, awayScore: 0})).toBe('0–0'));
  it('returns empty string for empty object', () => expect(formatMatchLabel({})).toBe(''));
  it('returns empty string for undefined', () => expect(formatMatchLabel(undefined)).toBe(''));
});
