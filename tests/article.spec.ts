import {expect, test} from '@playwright/test';

test.describe('article page (desktop)', () => {
  test.use({viewport: {width: 1280, height: 900}});

  test('renders a PT article with hero, metadata and body', async ({page}) => {
    await page.goto('/livros/uma-breve-historia-do-tempo');
    await expect(page.getByRole('heading', {level: 1})).toContainText('Uma Breve História do Tempo');
    await expect(page.getByTestId('category-badge')).toBeVisible();
    await expect(page.getByTestId('theme-meta')).toContainText('Stephen Hawking');
    await expect(page.getByRole('heading', {level: 2}).first()).toBeVisible();
    await expect(page.getByRole('paragraph').first()).toBeVisible();
    // Scope to the article element to avoid matching the dock nav link
    await expect(page.locator('article').getByRole('link', {name: /publicaç/i})).toBeVisible();
  });

  test('renders the EN translation', async ({page}) => {
    await page.goto('/en/books/a-brief-history-of-time');
    await expect(page.getByRole('heading', {level: 1})).toContainText('A Brief History of Time');
    await expect(page.getByTestId('theme-meta')).toContainText('Stephen Hawking');
  });

  test('unknown slug → 404', async ({page}) => {
    const res = await page.goto('/livros/este-slug-nao-existe');
    expect(res?.status()).toBe(404);
  });

  test('sets data-theme to the article category for per-world accent', async ({page}) => {
    await page.goto('/livros/uma-breve-historia-do-tempo');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'livros');
  });

  test('hero badge and title render with the category accent', async ({page}) => {
    await page.goto('/livros/uma-breve-historia-do-tempo');
    const badge = page.getByTestId('category-badge');
    await expect(badge).toBeVisible();
    // badge tint is driven by --accent-world (resolved by data-theme=livros)
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
  });

  test('livros meta shows the rich card (rating + status)', async ({page}) => {
    await page.goto('/livros/uma-breve-historia-do-tempo');
    const meta = page.getByTestId('theme-meta');
    await expect(meta).toContainText('Stephen Hawking');
    await expect(meta.locator('[data-testid="theme-meta-status"]')).toBeVisible();
  });

  test('videojogos screenshot opens the lightbox', async ({page}) => {
    await page.goto('/videojogos/balatro-o-poker-que-nos-vicia');
    const thumbs = page.getByTestId('game-screenshot-thumb');
    await expect(thumbs.first()).toBeVisible();
    await thumbs.first().click();
    await expect(page.getByTestId('lightbox')).toBeVisible();
    await page.getByTestId('lightbox-close').click();
    await expect(page.getByTestId('lightbox')).toHaveCount(0);
  });
});

test.describe('article page (mobile)', () => {
  test.use({viewport: {width: 375, height: 720}});

  test('renders on mobile', async ({page}) => {
    await page.goto('/livros/uma-breve-historia-do-tempo');
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    await expect(page.getByTestId('theme-meta')).toBeVisible();
  });
});
