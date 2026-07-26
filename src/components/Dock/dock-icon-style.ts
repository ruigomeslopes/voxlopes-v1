import type {CSSProperties} from 'react';
import {CATEGORIES, CATEGORY_META, type Category} from '@/sanity/category';
import type {DockItem} from './dock-items';

const NEUTRAL = 'text-text-muted';
const NEUTRAL_HOVER = 'hover:text-text';

/** Which world's page (if any) the current pathname belongs to.
 * `pathname` is the canonical pt-keyed path from `usePathname()`
 * (`@/i18n/navigation`), so it matches `CATEGORY_META[c].segment` directly
 * regardless of the active locale. */
export function activeCategoryFromPathname(pathname: string): Category | undefined {
  return CATEGORIES.find((c) => {
    const base = `/${CATEGORY_META[c].segment}`;
    return pathname === base || pathname.startsWith(`${base}/`);
  });
}

/** Icon colour presentation for one Dock item, shared by `DockBar` and
 * `MobileDock` so the hover/active rule can't drift between desktop and
 * mobile:
 * - Non-world items: always neutral, never tint (not even on hover).
 * - World item matching the current page's world: persistent accent tint,
 *   via inline `style` (the accent CSS var is only known at runtime).
 * - World item elsewhere: stays neutral, tints to its accent on hover — via
 *   a static, non-interpolated CSS custom property name (`--icon-accent`)
 *   set inline and referenced by a fixed Tailwind arbitrary-value class
 *   (`hover:text-[var(--icon-accent)]`). Only the *value* is dynamic; the
 *   class string itself is a literal, so Tailwind's build-time scanner can
 *   still find and emit it — a template-literal class name interpolating the
 *   var *name* (e.g. `` text-[var(--accent-${category})] ``) would not be
 *   resolvable and would silently apply no colour at all.
 */
export function dockIconPresentation(
  item: DockItem,
  activeCategory: Category | undefined
): {className: string; style?: CSSProperties} {
  if (!item.category) {
    return {className: `${NEUTRAL} ${NEUTRAL_HOVER}`};
  }

  const accentVar = CATEGORY_META[item.category].accentVar;

  if (item.category === activeCategory) {
    return {className: '', style: {color: accentVar}};
  }

  return {
    className: `${NEUTRAL} hover:text-[var(--icon-accent)]`,
    style: {'--icon-accent': accentVar} as CSSProperties
  };
}
