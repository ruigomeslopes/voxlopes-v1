import {describe, expect, it} from 'vitest';
import {statusOptions} from './statusSwatch.logic';

describe('statusOptions', () => {
  it('lists book statuses', () =>
    expect(statusOptions('book').map((o) => o.value)).toEqual(['reading', 'read', 'wishlist']));
  it('lists game statuses', () =>
    expect(statusOptions('game').map((o) => o.value)).toEqual(['playing', 'finished', 'backlog']));
  it('lists place statuses', () =>
    expect(statusOptions('place').map((o) => o.value)).toEqual(['visited', 'wishlist']));
});
