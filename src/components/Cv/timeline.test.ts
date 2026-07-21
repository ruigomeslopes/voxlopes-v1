import {describe, expect, test} from 'vitest';
import {sortByStartDesc, type DatedEntry} from './timeline';

const e = (start: string, end = ''): DatedEntry => ({start, end});

describe('sortByStartDesc', () => {
  test('orders most-recent start first', () => {
    const sorted = sortByStartDesc([e('2019'), e('2023'), e('2021')]);
    expect(sorted.map((x) => x.start)).toEqual(['2023', '2021', '2019']);
  });
  test('treats empty/undefined start as oldest', () => {
    const sorted = sortByStartDesc([e('2020'), e('')]);
    expect(sorted[0].start).toBe('2020');
  });
  test('does not mutate the input', () => {
    const input = [e('2019'), e('2023')];
    sortByStartDesc(input);
    expect(input.map((x) => x.start)).toEqual(['2019', '2023']);
  });
});
