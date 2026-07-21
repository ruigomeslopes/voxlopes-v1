import {expect, test} from '@playwright/test';

const DESKTOP = {width: 1280, height: 900};
const TABLET = {width: 834, height: 1112};
const MOBILE = {width: 375, height: 720};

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
