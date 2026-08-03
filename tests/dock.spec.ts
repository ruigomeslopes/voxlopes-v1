import {expect, test, type Page} from '@playwright/test';

const DESKTOP = {width: 1280, height: 900};
const TABLET = {width: 834, height: 1112};
const MOBILE = {width: 375, height: 720};

/** Resolves a CSS custom property to the browser's normalised `rgb(...)`
 * colour string, read live from `document.documentElement` — never
 * hardcode a hex value here, it would drift the moment the token changes. */
async function resolveVarColor(page: Page, varName: string): Promise<string> {
  return page.evaluate((name) => {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    const probe = document.createElement('div');
    probe.style.color = raw;
    document.body.appendChild(probe);
    const rgb = getComputedStyle(probe).color;
    probe.remove();
    return rgb;
  }, varName);
}

test.describe('Dock — desktop', () => {
  test.use({viewport: DESKTOP});

  test('hero shows the bottom magnified dock with 10 controls', async ({page}) => {
    await page.goto('/');
    const dock = page.getByTestId('dock');
    await expect(dock).toHaveAttribute('data-variant', 'hero');
    await expect(dock.getByRole('link')).toHaveCount(8);
    await expect(dock.getByRole('button')).toHaveCount(2);
  });

  test('about link points to /eu', async ({page}) => {
    await page.goto('/');
    await expect(
      page.getByTestId('dock').getByRole('link', {name: 'Sobre mim'})
    ).toHaveAttribute('href', '/eu');
  });

  test('scrolling past hero swaps to the top menu bar', async ({page}) => {
    await page.goto('/');
    // Wait for the dock to mount (React hydration) before scrolling.
    await expect(page.getByTestId('dock')).toBeVisible();
    // The index hero is one screen tall; add scroll room past it.
    await page.evaluate(() => {
      const s = document.createElement('div');
      s.style.height = '200vh';
      document.body.appendChild(s);
    });
    // mouse.wheel doesn't move window.scrollY in headless Playwright; use
    // scrollTo so the scroll event fires on the window as the component expects.
    await page.evaluate(() => window.scrollTo(0, 1200));
    const dock = page.getByTestId('dock');
    await expect(dock).toHaveAttribute('data-variant', 'bar');
  });

  test('menu bar hides on scroll down and shows on scroll up', async ({page}) => {
    await page.goto('/');
    // Wait for the dock to mount (React hydration) before scrolling.
    await expect(page.getByTestId('dock')).toBeVisible();
    // The placeholder section is min-h-screen; extend it so there is enough
    // room to scroll past the hero AND then further down to trigger hide/show.
    await page.evaluate(() => {
      const s = document.createElement('div');
      s.style.height = '300vh';
      document.body.appendChild(s);
    });
    await page.evaluate(() => window.scrollTo(0, 1200)); // into scrolled state
    const dock = page.getByTestId('dock');
    await expect(dock).toHaveAttribute('data-variant', 'bar');
    await page.evaluate(() => window.scrollTo(0, 1600)); // down → hide
    await expect(dock).toHaveCSS('opacity', '0');
    await page.evaluate(() => window.scrollTo(0, 1200)); // up → show
    await expect(dock).toHaveCSS('opacity', '1');
  });

  test('hovering an item magnifies it', async ({page}) => {
    await page.goto('/');
    const home = page.getByTestId('dock').getByRole('link', {name: 'Início'});
    const box = (await home.boundingBox())!;
    const before = box.width;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await expect.poll(async () => (await home.boundingBox())!.width).toBeGreaterThan(before);
  });
});

// The hero-state dock's `bottom` offset is computed from #hero-sentinel's own
// position (computeHeroBottomOffset), not a fixed viewport-relative value —
// assert this at two different viewport heights so a regression back to a
// fixed offset (which would let the gap balloon or shrink with height) gets
// caught, not just "the dock renders somewhere near the bottom".
async function heroDockContentGap(page: import('@playwright/test').Page) {
  await page.goto('/');
  const dock = page.getByTestId('dock');
  await expect(dock).toHaveAttribute('data-variant', 'hero');
  const dockBox = (await dock.boundingBox())!;
  const sentinelBox = await page.locator('#hero-sentinel').boundingBox();
  // The dock sits just below the sentinel (which marks the hero content's own
  // end) — its bottom edge should be a small, ~constant distance past it.
  return dockBox.y + dockBox.height - sentinelBox!.y;
}

test.describe('Dock — hero hugs Hero content', () => {
  test('gap between the hero content end and the dock is small at a tall viewport', async ({page}) => {
    await page.setViewportSize({width: 1280, height: 1024});
    const gap = await heroDockContentGap(page);
    expect(gap).toBeGreaterThanOrEqual(0);
    expect(gap).toBeLessThan(60);
  });

  test('gap between the hero content end and the dock is small at a short viewport', async ({page}) => {
    await page.setViewportSize({width: 1280, height: 700});
    const gap = await heroDockContentGap(page);
    expect(gap).toBeGreaterThanOrEqual(0);
    expect(gap).toBeLessThan(60);
  });
});

// While still in hero mode, the Dock live-tracks the sentinel's position on
// every scroll tick (see useDockState.ts) so it keeps "hugging" the Hero's
// own content as it scrolls away, rather than sitting at a fixed spot the
// page's other content could scroll into. Two real regressions were found
// this way and are locked in here: (1) an earlier "freeze the position to
// stop it moving" attempt broke this and let the WorldGateway heading scroll
// underneath/through the Dock; (2) the hand-off to the bar was timed off the
// sentinel alone, which is `HERO_DOCK_TOP_OVERSHOOT` px shorter than the
// Dock's own box — the Dock's top was scrolling off-screen, invisible, for
// a stretch while `data-variant` still read 'hero', then snapping back into
// view as the bar Dock for one frame (a visible "pop"/collision) once the
// hand-off finally fired.
test.describe('Dock — hero content-tracking stays collision-free', () => {
  test.use({viewport: DESKTOP});

  test('never overlaps the WorldGateway heading while scrolling through the hero', async ({
    page
  }) => {
    await page.goto('/');
    const dock = page.getByTestId('dock');
    const heading = page.getByRole('heading', {level: 2}).first();

    for (const y of [0, 100, 200, 300, 400, 500]) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y);
      if ((await dock.getAttribute('data-variant')) !== 'hero') break;
      const dockBox = (await dock.boundingBox())!;
      const headingBox = (await heading.boundingBox())!;
      expect(headingBox.y, `overlap at scrollY=${y}`).toBeGreaterThanOrEqual(
        dockBox.y + dockBox.height
      );
    }
  });

  test('never gets clipped at the top of the viewport while data-variant still reads "hero"', async ({
    page
  }) => {
    await page.goto('/');
    const dock = page.getByTestId('dock');
    // The Dock's own box is taller than its clearance below the sentinel
    // (see HERO_DOCK_TOP_OVERSHOOT), so its TOP edge — not its bottom edge —
    // is what goes negative (clipped by the viewport top) first, before the
    // hand-off to the bar fires. The real hand-off boundary sits close to
    // (just before) the sentinel's own resting position — sweep in fine
    // steps up to well past that point, derived from the live page rather
    // than hardcoded pixels, so this actually straddles the boundary
    // regardless of the exact clearance/overshoot constants in play.
    const sentinelRestY = (await page.locator('#hero-sentinel').boundingBox())!.y;
    for (let y = 0; y <= sentinelRestY + 40; y += 10) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y);
      if ((await dock.getAttribute('data-variant')) !== 'hero') break;
      const dockBox = (await dock.boundingBox())!;
      expect(dockBox.y, `clipped at top at scrollY=${y}`).toBeGreaterThanOrEqual(0);
    }
  });
});

// The Dock lives in the shared locale layout and never unmounts across
// client-side navigation — a regression here (e.g. dropping `pathname` from
// useDockState's effect dependencies) would freeze the Dock's variant and
// heroBottomOffset at whatever the FIRST page happened to compute, then reuse
// that stale, page-specific pixel offset on every later page: a thematic
// page (no #hero-sentinel) would wrongly render the hero-variant dock at a
// leftover position from the home page, landing it mid-content instead of
// the correct top-anchored bar. Must navigate via a real Dock link (not
// page.goto, which forces a fresh mount and would never exercise this).
test.describe('Dock — recomputes on client-side navigation', () => {
  test.use({viewport: DESKTOP});

  test('leaving the hero page for a thematic page switches to the top bar, not a stale hero position', async ({
    page
  }) => {
    await page.goto('/');
    const dock = page.getByTestId('dock');
    await expect(dock).toHaveAttribute('data-variant', 'hero');

    await dock.getByRole('link', {name: 'Livros'}).click();
    await page.waitForURL('**/livros');

    await expect(dock).toHaveAttribute('data-variant', 'bar');
    const box = (await dock.boundingBox())!;
    // top-4 fixed bar: near the top, not a leftover hero-page bottom offset
    // that would land it deep in the page.
    expect(box.y).toBeLessThan(120);
  });

  test('returning to the hero page re-measures its own sentinel, not a frozen prior value', async ({
    page
  }) => {
    await page.goto('/livros');
    const dock = page.getByTestId('dock');
    await expect(dock).toHaveAttribute('data-variant', 'bar');

    await dock.getByRole('link', {name: 'Início'}).click();
    await page.waitForURL('http://localhost:3100/');

    await expect(dock).toHaveAttribute('data-variant', 'hero');
    const dockBox = (await dock.boundingBox())!;
    const sentinelBox = await page.locator('#hero-sentinel').boundingBox();
    const gap = dockBox.y + dockBox.height - sentinelBox!.y;
    expect(gap).toBeGreaterThanOrEqual(0);
    expect(gap).toBeLessThan(60);
  });
});

test.describe('Dock — tablet', () => {
  test.use({viewport: TABLET});

  test('hero uses the horizontal dock like desktop', async ({page}) => {
    await page.goto('/');
    await expect(page.getByTestId('dock')).toHaveAttribute('data-variant', 'hero');
  });
});

test.describe('Dock — mobile', () => {
  test.use({viewport: MOBILE});

  test('hero shows the vertical right-side dock', async ({page}) => {
    await page.goto('/');
    await expect(page.getByTestId('dock')).toHaveAttribute(
      'data-variant',
      'mobile-hero'
    );
  });

  test('scrolling swaps to a FAB that toggles a vertical list', async ({page}) => {
    await page.goto('/');
    // Wait for the dock to mount (React hydration) before scrolling.
    await expect(page.getByTestId('dock')).toBeVisible();
    // Extend the placeholder so there is ample room to scroll past the hero
    // (on a short mobile viewport the default height barely scrolls).
    await page.evaluate(() => {
      const s = document.createElement('div');
      s.style.height = '300vh';
      document.body.appendChild(s);
    });
    await page.evaluate(() => window.scrollTo(0, 1200));
    const dock = page.getByTestId('dock');
    await expect(dock).toHaveAttribute('data-variant', 'mobile-fab');

    await expect(page.getByTestId('dock-fab-list')).toBeHidden();
    await page.getByTestId('dock-fab').click();
    await expect(page.getByTestId('dock-fab-list')).toBeVisible();
    await page.getByTestId('dock-fab').click();
    await expect(page.getByTestId('dock-fab-list')).toBeHidden();
  });
});

// ─── Thematic pages (no hero-sentinel) ───────────────────────────────────────
// On pages that have no #hero-sentinel (/books, /football, /games, /travel and
// their PT equivalents) useDockState immediately sets heroVisible=false, so the
// dock always renders as 'desktop-bar' — fixed at the top, centered — and hides
// on scroll-down. These tests lock that behaviour so a future accidental
// hero-sentinel on a thematic page can't silently break it.

test.describe('Dock — thematic pages (desktop)', () => {
  test.use({viewport: DESKTOP});

  test('dock is centered at the top on a thematic page', async ({page}) => {
    await page.goto('/en/books');
    const dock = page.getByTestId('dock');
    // Must be in bar variant (no hero on this page)
    await expect(dock).toHaveAttribute('data-variant', 'bar');
    await expect(dock).toBeVisible();
    // Bounding-box check: top region + horizontally centred
    const box = await dock.boundingBox();
    expect(box).not.toBeNull();
    // top-4 → y should be well under 120px
    expect(box!.y).toBeLessThan(120);
    // left-1/2 -translate-x-1/2 → centre of element ≈ half the viewport width
    const centre = box!.x + box!.width / 2;
    expect(Math.abs(centre - DESKTOP.width / 2)).toBeLessThan(40);
  });

  test('dock hides on scroll-down and returns on scroll-up (thematic page)', async ({page}) => {
    await page.goto('/en/books');
    const dock = page.getByTestId('dock');
    await expect(dock).toHaveAttribute('data-variant', 'bar');
    await expect(dock).toBeVisible();
    // Extend the page so there is enough room to scroll
    await page.evaluate(() => {
      const s = document.createElement('div');
      s.style.height = '300vh';
      document.body.appendChild(s);
    });
    // Scroll down → hidden (Framer Motion animates opacity to 0 and y to -120)
    await page.evaluate(() => window.scrollTo(0, 600));
    await expect(dock).toHaveCSS('opacity', '0');
    // Scroll back up → visible again
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(dock).toHaveCSS('opacity', '1');
  });
});

// ─── Per-world Dock icon colour ──────────────────────────────────────────────
// World items (football/books/travel/games) tint with their world's accent on
// hover; the icon of the world whose page you're on stays tinted persistently.
// Non-world items never tint. See CATEGORY_META (`src/sanity/category.ts`).

test.describe('Dock — per-world icon colour', () => {
  test.use({viewport: DESKTOP});

  test('the active world page shows its Dock icon in the world accent colour', async ({page}) => {
    await page.goto('/livros');
    const icon = page.getByTestId('dock').getByRole('link', {name: 'Livros'}).locator('svg');
    const expected = await resolveVarColor(page, '--accent-livros');
    await expect(icon).toHaveCSS('color', expected);
  });

  test('a non-world page shows every Dock icon in the neutral colour', async ({page}) => {
    await page.goto('/cv');
    const dock = page.getByTestId('dock');
    const expectedNeutral = await resolveVarColor(page, '--text-muted');
    await expect(dock.getByRole('link', {name: 'Livros'}).locator('svg')).toHaveCSS(
      'color',
      expectedNeutral
    );
    await expect(dock.getByRole('link', {name: 'Início'}).locator('svg')).toHaveCSS(
      'color',
      expectedNeutral
    );
  });

  test('hovering a world icon on a non-world page tints it; un-hovering reverts it', async ({
    page
  }) => {
    await page.goto('/cv');
    const booksLink = page.getByTestId('dock').getByRole('link', {name: 'Livros'});
    const icon = booksLink.locator('svg');
    const expectedAccent = await resolveVarColor(page, '--accent-livros');
    const expectedNeutral = await resolveVarColor(page, '--text-muted');

    await expect(icon).toHaveCSS('color', expectedNeutral);

    const box = (await booksLink.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await expect(icon).toHaveCSS('color', expectedAccent);

    await page.mouse.move(0, 0);
    await expect(icon).toHaveCSS('color', expectedNeutral);
  });
});
