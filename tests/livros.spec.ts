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
    for (const id of ['ledger-read', 'ledger-reading', 'ledger-wishlist', 'ledger-pages']) {
      await expect(page.getByTestId(id)).toBeVisible();
    }
  });

  test('status counter routes to the filtered grid', async ({page}) => {
    await page.goto('/livros');
    await page.getByTestId('counter-read').click();
    await expect(page).toHaveURL(/\/publicacoes\?.*categoria=livros.*estado=read/);
  });

  test('favourites shelf carousel advances on ArrowRight', async ({page}) => {
    await page.goto('/livros');
    const shelf = page.getByTestId('favourites-shelf');
    await expect(shelf).toBeVisible();
    const items = shelf.getByTestId('carousel-item');
    expect(await items.count()).toBeGreaterThan(0);
    await shelf.locator('ul').focus();
    await page.keyboard.press('ArrowRight');
    await expect(items.nth(1)).toBeVisible();
  });

  test('timeline and wishlist render, and a wishlist card navigates', async ({page}) => {
    await page.goto('/livros');
    await expect(page.getByTestId('book-timeline')).toBeVisible();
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
