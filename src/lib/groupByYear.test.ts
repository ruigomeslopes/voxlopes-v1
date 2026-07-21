// src/lib/groupByYear.test.ts
import {describe, expect, it} from 'vitest';
import {groupByYear} from './groupByYear';

type Item = {id: string; date?: string};
const item = (id: string, date?: string): Item => ({id, date});

describe('groupByYear (generic)', () => {
  it('groups by year from the accessor, newest year first', () => {
    const groups = groupByYear(
      [item('a', '2026-03-01'), item('b', '2025-06-01'), item('c', '2026-01-01')],
      (i) => i.date
    );
    expect(groups.map((g) => g.year)).toEqual([2026, 2025]);
    expect(groups[0].items.map((i) => i.id)).toEqual(['a', 'c']);
    expect(groups[1].items.map((i) => i.id)).toEqual(['b']);
  });

  it('buckets undated items under year 0, last', () => {
    const groups = groupByYear([item('a', '2025-01-01'), item('x')], (i) => i.date);
    expect(groups.map((g) => g.year)).toEqual([2025, 0]);
  });

  it('reads the ISO year prefix — no UTC-midnight rollback in negative-offset timezones', () => {
    // "2025-01-01" via new Date().getFullYear() rolls back to 2024 in e.g.
    // America/Los_Angeles; the prefix read keeps it 2025 in every timezone.
    const groups = groupByYear([item('a', '2025-01-01'), item('b', '2024-12-31')], (i) => i.date);
    expect(groups.map((g) => g.year)).toEqual([2025, 2024]);
  });

  it('returns [] for no items', () => {
    expect(groupByYear([], (i: Item) => i.date)).toEqual([]);
  });
});
