import {expect, test} from '@playwright/test';

test.describe('settings popover (desktop)', () => {
  test.use({viewport: {width: 1280, height: 900}});

  test('opens, toggles dark mode, persists across reload', async ({page}) => {
    await page.goto('/');
    await expect(page.getByTestId('dock')).toBeVisible();
    await page.getByRole('button', {name: 'Definições'}).click();
    await expect(page.getByTestId('settings-popover')).toBeVisible();

    await page.getByTestId('theme-dark').click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);
  });

  test('accent choice applies and persists with no flash', async ({page}) => {
    await page.goto('/');
    await expect(page.getByTestId('dock')).toBeVisible();
    await page.getByRole('button', {name: 'Definições'}).click();
    await page.getByTestId('accent-futebol').click();
    await expect(page.locator('html')).toHaveAttribute('data-accent', 'futebol');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-accent', 'futebol');
  });

  test('language toggle navigates to the EN pathname', async ({page}) => {
    await page.goto('/');
    await expect(page.getByTestId('dock')).toBeVisible();
    await page.getByRole('button', {name: 'Definições'}).click();
    await page.getByTestId('lang-en').click();
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.getByRole('button', {name: 'Settings'})).toBeVisible();
  });

  test('Escape closes the popover and returns focus to the gear', async ({page}) => {
    await page.goto('/');
    await expect(page.getByTestId('dock')).toBeVisible();
    const gear = page.getByRole('button', {name: 'Definições'});
    await gear.click();
    await expect(page.getByTestId('settings-popover')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('settings-popover')).toHaveCount(0);
    await expect(gear).toBeFocused();
  });

  test('click outside closes the popover', async ({page}) => {
    await page.goto('/');
    await expect(page.getByTestId('dock')).toBeVisible();
    await page.getByRole('button', {name: 'Definições'}).click();
    await expect(page.getByTestId('settings-popover')).toBeVisible();
    // Click far from the popover and the dock.
    await page.mouse.click(20, 20);
    await expect(page.getByTestId('settings-popover')).toHaveCount(0);
  });

  test('scrolled top bar opens the popover below the gear', async ({page}) => {
    await page.goto('/');
    await expect(page.getByTestId('dock')).toBeVisible();
    // The index hero is one screen tall; add scroll room past it.
    await page.evaluate(() => {
      const s = document.createElement('div');
      s.style.height = '200vh';
      document.body.appendChild(s);
    });
    // Scroll past the hero so the dock becomes the top bar (desktop-bar).
    await page.evaluate(() => window.scrollTo(0, 1200));
    const dock = page.getByTestId('dock');
    await expect(dock).toHaveAttribute('data-variant', 'bar');
    const gear = page.getByRole('button', {name: 'Definições'});
    await gear.click();
    const popover = page.getByTestId('settings-popover');
    await expect(popover).toBeVisible();
    const gearBox = (await gear.boundingBox())!;
    const popBox = (await popover.boundingBox())!;
    // "below" placement: popover top is at/under the gear's bottom.
    expect(popBox.y).toBeGreaterThanOrEqual(gearBox.y + gearBox.height - 1);
  });
});

test.describe('settings popover (mobile)', () => {
  test.use({viewport: {width: 375, height: 800}});

  test('opens from the mobile-hero list and toggles dark mode', async ({page}) => {
    await page.goto('/');
    await expect(page.getByTestId('dock')).toHaveAttribute('data-variant', 'mobile-hero');
    await page.getByRole('button', {name: 'Definições'}).click();
    await expect(page.getByTestId('settings-popover')).toBeVisible();
    await page.getByTestId('theme-dark').click();
    await expect(page.locator('html')).toHaveClass(/dark/);
  });
});
