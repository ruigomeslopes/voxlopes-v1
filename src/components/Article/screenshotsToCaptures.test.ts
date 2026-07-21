import {describe, expect, it} from 'vitest';
import {screenshotsToCaptures} from './screenshotsToCaptures';

describe('screenshotsToCaptures', () => {
  it('returns [] for undefined/empty input', () => {
    expect(screenshotsToCaptures(undefined, {title: 'X', slug: 'x'})).toEqual([]);
    expect(screenshotsToCaptures([], {title: 'X', slug: 'x'})).toEqual([]);
  });

  it('maps each screenshot to a Capture with title/slug/platform', () => {
    const shots = [
      {_type: 'image', asset: {_ref: 'a'}, alt: 'first', caption: 'cap1'},
      {_type: 'image', asset: {_ref: 'b'}, alt: 'second'}
    ];
    const out = screenshotsToCaptures(shots, {title: 'Hades II', slug: 'hades-2', platform: 'PC'});
    expect(out).toHaveLength(2);
    expect(out[0]).toMatchObject({alt: 'first', caption: 'cap1', gameTitle: 'Hades II', slug: 'hades-2', platform: 'PC'});
    expect(out[0].image).toBe(shots[0]);
    expect(out[1].alt).toBe('second');
    expect(out[1].caption).toBeUndefined();
  });

  it('skips entries without an asset', () => {
    const shots = [{_type: 'image', alt: 'no-asset'}, {_type: 'image', asset: {_ref: 'b'}, alt: 'ok'}];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const out = screenshotsToCaptures(shots as any, {title: 'X', slug: 'x'});
    expect(out).toHaveLength(1);
    expect(out[0].alt).toBe('ok');
  });
});
