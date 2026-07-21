// tests/videojogos.spec.ts
import {expect, test} from '@playwright/test';

test.describe('videojogos page (desktop)', () => {
  test.use({viewport: {width: 1280, height: 900}});

  test('renders every world section (PT)', async ({page}) => {
    await page.goto('/videojogos');
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    await expect(page.getByTestId('now-playing-hero')).toBeVisible();
    await expect(page.getByTestId('spotlight-card')).toBeVisible(); // seed has a playing game
    await expect(page.getByTestId('game-counters')).toBeVisible();
    await expect(page.getByTestId('odometer-band')).toBeVisible();
    await expect(page.getByTestId('hall-of-fame')).toBeVisible();
    await expect(page.getByTestId('quest-log')).toBeVisible();
    await expect(page.getByTestId('trophy-cabinet')).toBeVisible();
  });

  test('counters show the seeded numbers', async ({page}) => {
    await page.goto('/videojogos');
    // Seed: 1 playing / 2 finished / 1 backlog.
    await expect(page.getByTestId('counter-playing')).toContainText('1');
    await expect(page.getByTestId('counter-finished')).toContainText('2');
    await expect(page.getByTestId('counter-backlog')).toContainText('1');
  });

  test('a counter links to the filtered grid', async ({page}) => {
    await page.goto('/videojogos');
    await page.getByTestId('counter-finished').click();
    await expect(page).toHaveURL(/\/publicacoes\?.*categoria=videojogos.*estado=finished/);
  });

  test('a trophy tile navigates to the game page', async ({page}) => {
    await page.goto('/videojogos');
    await page.getByTestId('trophy-tile').first().click();
    await expect(page).toHaveURL(/\/videojogos\/.+/);
  });

  test('hall of fame supports keyboard navigation', async ({page}) => {
    await page.goto('/videojogos');
    const track = page.getByTestId('hall-of-fame').locator('ul');
    await track.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('carousel-item').nth(1)).toHaveAttribute('data-active', 'true');
  });

  test('capture lab opens the lightbox and navigates', async ({page}) => {
    await page.goto('/videojogos');
    await page.getByTestId('capture-thumb').first().click();
    await expect(page.getByTestId('lightbox')).toBeVisible();
    await expect(page.getByTestId('lightbox-hud')).toContainText('1 de');
    await page.getByTestId('lightbox-next').click();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('lightbox')).toHaveCount(0);
  });

  test('press start routes to the games-filtered grid', async ({page}) => {
    await page.goto('/videojogos');
    await page.getByTestId('press-start').click();
    await expect(page).toHaveURL(/\/publicacoes\?.*categoria=videojogos/);
  });

  test('renders the EN page', async ({page}) => {
    await page.goto('/en/games');
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    await expect(page.getByTestId('now-playing-hero')).toBeVisible();
  });
});

test.describe('videojogos page (mobile)', () => {
  test.use({viewport: {width: 375, height: 720}});
  test('stacks and still shows the hero + counters', async ({page}) => {
    await page.goto('/videojogos');
    await expect(page.getByTestId('now-playing-hero')).toBeVisible();
    await expect(page.getByTestId('game-counters')).toBeVisible();
  });
});
