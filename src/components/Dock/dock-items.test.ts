import {describe, expect, test} from 'vitest';
import {DOCK_ITEMS} from './dock-items';

describe('DOCK_ITEMS', () => {
  test('has 10 items', () => expect(DOCK_ITEMS).toHaveLength(10));
  test('ids are unique', () => {
    const ids = DOCK_ITEMS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  test('every item has a target or an action', () => {
    for (const item of DOCK_ITEMS) {
      expect(Boolean(item.href) || Boolean(item.action)).toBe(true);
    }
  });
  test('settings and contact are stub actions', () => {
    expect(DOCK_ITEMS.find((i) => i.id === 'settings')?.action).toBe('settings');
    expect(DOCK_ITEMS.find((i) => i.id === 'contact')?.action).toBe('contact');
  });
});
