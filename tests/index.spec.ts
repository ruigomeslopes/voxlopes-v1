import {expect, test} from '@playwright/test';

test.describe('index hero (desktop)', () => {
  test.use({viewport: {width: 1280, height: 900}});

  test('shows the hero with the photo and a scroll hint (page is scrollable)', async ({page}) => {
    await page.goto('/');
    await expect(page.getByTestId('dock')).toBeVisible();
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    await expect(page.getByTestId('hero-photo').first()).toBeVisible();
    await expect(page.getByTestId('scroll-hint')).toBeVisible();
  });

  test('premium link "livros" navigates to /livros', async ({page}) => {
    await page.goto('/');
    await expect(page.getByTestId('dock')).toBeVisible();
    await page.getByRole('link', {name: 'livros', exact: true}).click();
    await expect(page).toHaveURL(/\/livros$/);
  });

  test('premium link navigates to the localized EN pathname', async ({page}) => {
    await page.goto('/en');
    await expect(page.getByTestId('dock')).toBeVisible();
    await page.getByRole('link', {name: 'books', exact: true}).click();
    await expect(page).toHaveURL(/\/en\/books$/);
  });

  test('world gateway shows four cards that route to each world', async ({page}) => {
    await page.goto('/');
    const cards = page.getByTestId('world-card');
    await expect(cards).toHaveCount(4);
    await page.getByTestId('world-card').filter({hasText: /futebol/i}).click();
    await expect(page).toHaveURL(/\/futebol$/);
  });
});

test.describe('skip-to-content link (a11y)', () => {
  test.use({viewport: {width: 1280, height: 900}});

  test('first Tab reveals the skip link; activating it moves focus to <main>', async ({page}) => {
    await page.goto('/');
    await expect(page.getByTestId('dock')).toBeVisible();

    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', {name: /saltar|skip/i});
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();

    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main-content$/);
    const focusedId = await page.evaluate(() => document.activeElement?.id);
    expect(focusedId).toBe('main-content');
  });
});

test.describe('index hero (mobile)', () => {
  test.use({viewport: {width: 375, height: 720}});

  test('hero has no photo; the mobile photo section is below and back-to-top works', async ({page}) => {
    await page.goto('/');
    await expect(page.getByTestId('dock')).toHaveAttribute('data-variant', 'mobile-hero');
    await expect(page.getByTestId('mobile-photo')).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 1000));
    await expect(page.getByTestId('back-to-top')).toBeVisible();
    await page.getByTestId('back-to-top').click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(50);
  });
});
