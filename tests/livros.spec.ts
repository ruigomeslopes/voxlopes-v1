// tests/livros.spec.ts
import {expect, test} from '@playwright/test';

test.describe('livros world (desktop)', () => {
  test.use({viewport: {width: 1280, height: 900}});

  test('hero shows heading and the lamp toggle flips', async ({page}) => {
    await page.goto('/livros');
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    const hero = page.getByTestId('lamp-hero');
    await expect(hero).toBeVisible();
    const before = await hero.getAttribute('data-lamp');
    await page.getByTestId('lamp-toggle').click();
    await expect(hero).not.toHaveAttribute('data-lamp', before ?? 'off');
  });

  test('ledger renders four odometers', async ({page}) => {
    await page.goto('/livros');
    await expect(page.getByTestId('reading-ledger')).toBeVisible();
    for (const id of ['ledger-read', 'ledger-authors-read', 'ledger-wishlist', 'ledger-pages']) {
      await expect(page.getByTestId(id)).toBeVisible();
    }
  });

  test('golden shelf renders top books (and authors, if seeded)', async ({page}) => {
    await page.goto('/livros');
    const shelf = page.getByTestId('golden-shelf');
    await expect(shelf).toBeVisible();
    const books = shelf.getByTestId('golden-shelf-book');
    expect(await books.count()).toBeGreaterThan(0);
    // Authors are optional content — assert the row renders correctly
    // *when present*, not that it exists (schema-level optionality).
    const authors = shelf.getByTestId('golden-shelf-author');
    const authorCount = await authors.count();
    if (authorCount > 0) await expect(authors.first()).toBeVisible();
  });

  test('hovering an author photo reveals their favourite book', async ({page}) => {
    await page.goto('/livros');
    const favourite = page.getByTestId('golden-shelf').getByTestId('golden-shelf-author-favourite').first();
    const count = await favourite.count();
    test.skip(count === 0, 'no favouriteAuthor doc has a favouriteBookTitle seeded');
    await expect(favourite).toHaveCSS('opacity', '0');
    await favourite.locator('..').hover();
    await expect(favourite).toHaveCSS('opacity', '1');
  });

  test('reading timeline renders year markers newest-first, and a spine navigates', async ({page}) => {
    await page.goto('/livros');
    const timeline = page.getByTestId('reading-timeline');
    await expect(timeline).toBeVisible();
    const years = await timeline.getByTestId('timeline-year-marker').evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-year'))));
    expect(years.length).toBeGreaterThan(1);
    expect(years).toEqual([...years].sort((a, b) => b - a));
    await timeline.getByTestId('timeline-spine').first().click();
    await expect(page).toHaveURL(/\/livros\//);
  });

  test('hovering a spine with data reveals title, rating and finished date', async ({page}) => {
    await page.goto('/livros');
    const withData = page.locator('[data-testid="reading-timeline"] [data-testid="timeline-spine"][aria-label*="·"]');
    const count = await withData.count();
    test.skip(count === 0, 'no read book has both a rating and a finished date seeded');
    const reveal = withData.first().getByTestId('timeline-spine-reveal');
    await expect(reveal).toHaveCSS('opacity', '0');
    await withData.first().hover();
    await expect(reveal).toHaveCSS('opacity', '1');
  });

  test('ArrowRight/ArrowLeft move focus between timeline spines', async ({page}) => {
    await page.goto('/livros');
    const spines = page.getByTestId('reading-timeline').getByTestId('timeline-spine');
    await spines.first().focus();
    const firstLabel = await spines.first().getAttribute('aria-label');
    await page.keyboard.press('ArrowRight');
    await expect(spines.nth(1)).toBeFocused();
    const secondLabel = await spines.nth(1).getAttribute('aria-label');
    expect(secondLabel).not.toBe(firstLabel);
    await page.keyboard.press('ArrowLeft');
    await expect(spines.first()).toBeFocused();
  });

  test('wishlist renders and a wishlist card navigates', async ({page}) => {
    await page.goto('/livros');
    await expect(page.getByTestId('wishlist-grid')).toBeVisible();
    await page.getByTestId('wishlist-card').first().click();
    await expect(page).toHaveURL(/\/livros\//);
  });

  test('cover wall opens the lightbox, navigates and closes', async ({page}) => {
    await page.goto('/livros');
    await page.getByTestId('cover-thumb').first().click();
    await expect(page.getByTestId('lightbox')).toBeVisible();
    await page.getByTestId('lightbox-next').click();
    await expect(page.getByTestId('lightbox')).toBeVisible();
    await page.getByTestId('lightbox-close').click();
    await expect(page.getByTestId('lightbox')).toHaveCount(0);
  });

  test('next-chapter CTA routes to the books-filtered grid', async ({page}) => {
    await page.goto('/livros');
    await page.getByTestId('next-chapter-start').click();
    await expect(page).toHaveURL(/\/publicacoes\?.*categoria=livros/);
  });

  test('renders the EN page', async ({page}) => {
    await page.goto('/en/books');
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    await expect(page.getByTestId('reading-ledger')).toBeVisible();
  });
});

test.describe('livros world (mobile)', () => {
  test.use({viewport: {width: 375, height: 720}});
  test('stacks and still shows hero + ledger', async ({page}) => {
    await page.goto('/livros');
    await expect(page.getByTestId('lamp-hero')).toBeVisible();
    await expect(page.getByTestId('reading-ledger')).toBeVisible();
  });
});
