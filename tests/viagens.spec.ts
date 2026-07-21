// tests/viagens.spec.ts
import {expect, test} from '@playwright/test';

test.describe('viagens world (desktop)', () => {
  test.use({viewport: {width: 1280, height: 900}});

  test('hero shows heading, map and the featured spotlight (PT)', async ({page}) => {
    await page.goto('/viagens');
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    await expect(page.getByTestId('map-hero')).toBeVisible();
    await expect(page.getByTestId('world-map')).toBeVisible();
    await expect(page.getByTestId('viagens-hero-spotlight')).toBeVisible();
  });

  test('map shows visited and wishlist pins', async ({page}) => {
    await page.goto('/viagens');
    await expect(page.locator('[data-status="visited"]').first()).toBeVisible();
    await expect(page.locator('[data-status="wishlist"]').first()).toBeVisible();
  });

  test('clicking a map pin swaps the spotlight', async ({page}) => {
    await page.goto('/viagens');
    const spotlight = page.getByTestId('viagens-hero-spotlight');
    const before = await spotlight.getByRole('heading', {level: 2}).textContent();
    await page.locator('[data-status="visited"]').last().click();
    await expect(async () => {
      const after = await spotlight.getByRole('heading', {level: 2}).textContent();
      expect(after).not.toBe(before);
    }).toPass();
  });

  test('ledger renders four odometers', async ({page}) => {
    await page.goto('/viagens');
    await expect(page.getByTestId('travel-ledger')).toBeVisible();
    for (const id of ['ledger-locais', 'ledger-paises', 'ledger-continentes', 'ledger-wishlist']) {
      await expect(page.getByTestId(id)).toBeVisible();
    }
  });

  test('featured carousel has items', async ({page}) => {
    await page.goto('/viagens');
    const items = page.getByTestId('featured-trips-carousel').getByTestId('carousel-item');
    expect(await items.count()).toBeGreaterThan(0);
  });

  test('timeline and wishlist render', async ({page}) => {
    await page.goto('/viagens');
    await expect(page.getByTestId('travel-timeline')).toBeVisible();
    await expect(page.getByTestId('wishlist-destinations')).toBeVisible();
  });

  test('gallery opens the lightbox, navigates and closes', async ({page}) => {
    await page.goto('/viagens');
    await page.getByTestId('gallery-thumb').first().click();
    await expect(page.getByTestId('lightbox')).toBeVisible();
    await page.getByTestId('lightbox-next').click();
    await expect(page.getByTestId('lightbox')).toBeVisible();
    await page.getByTestId('lightbox-close').click();
    await expect(page.getByTestId('lightbox')).toHaveCount(0);
  });

  test('CTA routes to the viagens-filtered grid', async ({page}) => {
    await page.goto('/viagens');
    await page.getByTestId('viagens-cta').click();
    await expect(page).toHaveURL(/\/publicacoes\?.*categoria=viagens/);
  });

  test('renders the EN page', async ({page}) => {
    await page.goto('/en/travel');
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    await expect(page.getByTestId('world-map')).toBeVisible();
    await expect(page.getByTestId('travel-ledger')).toBeVisible();
  });
});

test.describe('viagens world (mobile)', () => {
  test.use({viewport: {width: 375, height: 720}});
  test('stacks and still shows hero map + ledger', async ({page}) => {
    await page.goto('/viagens');
    await expect(page.getByTestId('world-map')).toBeVisible();
    await expect(page.getByTestId('travel-ledger')).toBeVisible();
  });
});
