import {describe, expect, test} from 'vitest';
import {
  computeHeroBottomOffset,
  computeHeroVisible,
  confirmScrollDir,
  nextHidden,
  selectMode
} from './dock-state';

describe('selectMode', () => {
  test('desktop hero', () => expect(selectMode(1280, true)).toBe('desktop-hero'));
  test('desktop scrolled', () => expect(selectMode(1280, false)).toBe('desktop-bar'));
  test('tablet uses desktop variants', () =>
    expect(selectMode(834, true)).toBe('desktop-hero'));
  test('768 boundary is desktop', () =>
    expect(selectMode(768, false)).toBe('desktop-bar'));
  test('mobile hero', () => expect(selectMode(375, true)).toBe('mobile-hero'));
  test('mobile scrolled', () => expect(selectMode(375, false)).toBe('mobile-fab'));
});

describe('nextHidden', () => {
  test('bar hides on scroll down', () =>
    expect(nextHidden('desktop-bar', 'down')).toBe(true));
  test('bar shows on scroll up', () =>
    expect(nextHidden('desktop-bar', 'up')).toBe(false));
  test('hero never hides', () =>
    expect(nextHidden('desktop-hero', 'down')).toBe(false));
  test('mobile-hero never hides', () =>
    expect(nextHidden('mobile-hero', 'down')).toBe(false));
  test('fab never hides', () =>
    expect(nextHidden('mobile-fab', 'down')).toBe(false));
});

describe('computeHeroVisible', () => {
  test('at top, sentinel not intersecting → still hero (tall-hero-below-fold bug)', () =>
    expect(computeHeroVisible(0, false)).toBe(true));
  test('at top, sentinel intersecting → hero', () =>
    expect(computeHeroVisible(0, true)).toBe(true));
  test('scrolled past, sentinel not intersecting → bar', () =>
    expect(computeHeroVisible(1200, false)).toBe(false));
  test('scrolled but sentinel still intersecting (unusually tall hero) → hero', () =>
    expect(computeHeroVisible(1200, true)).toBe(true));
});

describe('computeHeroBottomOffset', () => {
  test('normal case: content ends well above the viewport bottom', () =>
    expect(computeHeroBottomOffset(500, 900)).toBe(368));
  test('clamp floor: content taller than viewport clamps to 0, not a fixed fallback', () =>
    expect(computeHeroBottomOffset(1200, 900)).toBe(0));
  test('boundary: raw computation lands exactly at 0', () =>
    expect(computeHeroBottomOffset(868, 900)).toBe(0));
  test('short viewport: raw gap slightly negative still clamps to 0, never overlapping', () =>
    expect(computeHeroBottomOffset(577, 600)).toBe(0));
});

describe('confirmScrollDir', () => {
  test('sub-threshold movement (jitter) confirms nothing', () => {
    expect(confirmScrollDir(3)).toBeNull();
    expect(confirmScrollDir(-3)).toBeNull();
    expect(confirmScrollDir(0)).toBeNull();
  });
  test('at/above the threshold, confirms the direction of travel', () => {
    expect(confirmScrollDir(6)).toBe('down');
    expect(confirmScrollDir(-6)).toBe('up');
    expect(confirmScrollDir(50)).toBe('down');
    expect(confirmScrollDir(-50)).toBe('up');
  });
});
