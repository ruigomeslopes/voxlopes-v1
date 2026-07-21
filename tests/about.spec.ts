import {expect, test} from '@playwright/test';

test.describe('about page (desktop)', () => {
  test.use({viewport: {width: 1280, height: 900}});

  test('renders the PT about page with map + hobbies + CV CTA', async ({page}) => {
    await page.goto('/eu');
    await expect(page.getByRole('heading', {level: 1})).toContainText('Eu');
    await expect(page.getByTestId('hobbies')).toBeVisible();
    await expect(page.getByTestId('world-map')).toBeVisible();
    // Relies on the seed containing >=1 visited place (4 seeded today).
    await expect(page.locator('[data-status="visited"]').first()).toBeVisible();
  });

  test('CV CTA routes to /cv', async ({page}) => {
    await page.goto('/eu');
    await page.getByTestId('cv-cta').click();
    await expect(page).toHaveURL(/\/cv$/);
  });

  // Seed aboutPage has no portrait, so the Spotlight frame does not render;
  // assert the glow CV CTA is visible instead (Nocturno reskin smoke check).
  test('glow CV CTA is visible', async ({page}) => {
    await page.goto('/eu');
    await expect(page.getByTestId('cv-cta')).toBeVisible();
  });

  test('renders the EN about page', async ({page}) => {
    await page.goto('/en/about');
    await expect(page.getByRole('heading', {level: 1})).toContainText('About me');
    await expect(page.getByTestId('world-map')).toBeVisible();
  });
});

test.describe('about page (mobile)', () => {
  test.use({viewport: {width: 375, height: 720}});
  test('stacks and still shows the map', async ({page}) => {
    await page.goto('/eu');
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    await expect(page.getByTestId('world-map')).toBeVisible();
  });
});
