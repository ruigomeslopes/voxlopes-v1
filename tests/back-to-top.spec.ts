import {expect, test} from '@playwright/test';

test.describe('global BackToTop', () => {
  test.use({viewport: {width: 1280, height: 900}});

  test('appears after scrolling and returns to top (thematic page)', async ({page}) => {
    await page.goto('/en/books');
    await expect(page.getByTestId('back-to-top')).toHaveCount(0);
    await page.evaluate(() => window.scrollTo(0, window.innerHeight * 1.5));
    await expect(page.getByTestId('back-to-top')).toBeVisible();
    await page.getByTestId('back-to-top').click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(50);
  });
});
