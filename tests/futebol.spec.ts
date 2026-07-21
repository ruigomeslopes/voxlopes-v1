// tests/futebol.spec.ts
import {expect, test} from '@playwright/test';

test.describe('futebol world (desktop)', () => {
  test.use({viewport: {width: 1280, height: 900}});

  test('hero shows heading, map and the featured stadium (PT)', async ({page}) => {
    await page.goto('/futebol');
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    await expect(page.getByTestId('groundhop-hero')).toBeVisible();
    await expect(page.getByTestId('world-map')).toBeVisible();
    await expect(page.getByTestId('futebol-hero-featured')).toBeVisible();
  });

  test('map shows visited and wishlist pins', async ({page}) => {
    await page.goto('/futebol');
    await expect(page.locator('[data-status="visited"]').first()).toBeVisible();
    await expect(page.locator('[data-status="wishlist"]').first()).toBeVisible();
  });

  test('scoreboard renders four odometers', async ({page}) => {
    await page.goto('/futebol');
    await expect(page.getByTestId('football-scoreboard')).toBeVisible();
    for (const id of ['scoreboard-stadiums', 'scoreboard-countries', 'scoreboard-matches', 'scoreboard-goals']) {
      await expect(page.getByTestId(id)).toBeVisible();
    }
  });

  test('panteão carousel has items', async ({page}) => {
    await page.goto('/futebol');
    const items = page.getByTestId('panteao-carousel').getByTestId('carousel-item');
    expect(await items.count()).toBeGreaterThan(0);
  });

  test('visit timeline and wishlist targets render', async ({page}) => {
    await page.goto('/futebol');
    await expect(page.getByTestId('visit-timeline')).toBeVisible();
    await expect(page.getByTestId('wishlist-targets')).toBeVisible();
  });

  test('gallery opens the lightbox, navigates and closes', async ({page}) => {
    await page.goto('/futebol');
    await page.getByTestId('gallery-thumb').first().click();
    await expect(page.getByTestId('lightbox')).toBeVisible();
    await page.getByTestId('lightbox-next').click();
    await expect(page.getByTestId('lightbox')).toBeVisible();
    await page.getByTestId('lightbox-close').click();
    await expect(page.getByTestId('lightbox')).toHaveCount(0);
  });

  test('writings CTA routes to the football-filtered grid', async ({page}) => {
    await page.goto('/futebol');
    await page.getByTestId('futebol-cta').click();
    await expect(page).toHaveURL(/\/publicacoes\?.*categoria=futebol/);
  });

  test('renders the EN page', async ({page}) => {
    await page.goto('/en/football');
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    await expect(page.getByTestId('world-map')).toBeVisible();
    await expect(page.getByTestId('football-scoreboard')).toBeVisible();
  });
});

test.describe('futebol world (mobile)', () => {
  test.use({viewport: {width: 375, height: 720}});
  test('stacks and still shows hero map + scoreboard', async ({page}) => {
    await page.goto('/futebol');
    await expect(page.getByTestId('world-map')).toBeVisible();
    await expect(page.getByTestId('football-scoreboard')).toBeVisible();
  });
});
