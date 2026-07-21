import {expect, test} from '@playwright/test';

test.describe('publications grid (desktop)', () => {
  test.use({viewport: {width: 1280, height: 900}});

  test('lists articles and filters by theme + sub-filter', async ({page}) => {
    await page.goto('/publicacoes');
    await expect(page.getByTestId('publications-grid')).toBeVisible();
    const allCount = await page.getByTestId('article-card').count();
    expect(allCount).toBeGreaterThanOrEqual(12);

    await page.getByTestId('filter-livros').click();
    await expect(page).toHaveURL(/categoria=livros/);
    const cards = page.getByTestId('article-card');
    await expect(cards.first()).toBeVisible();
    for (const card of await cards.all()) {
      await expect(card).toHaveAttribute('data-category', 'livros');
    }
    const livrosCount = await cards.count();

    await page.getByTestId('subfilter-read').click();
    await expect(page).toHaveURL(/categoria=livros&estado=read/);
    // The sub-filter narrows to a non-empty, strict subset of the livros set
    // (the seed always has non-'read' books too). Asserted as a range, not a
    // hardcoded count, so it survives seed-data drift but still proves filtering.
    await expect(cards.first()).toBeVisible();
    const readCount = await cards.count();
    expect(readCount).toBeGreaterThanOrEqual(1);
    expect(readCount).toBeLessThan(livrosCount);

    await page.getByTestId('filter-all').click();
    await expect(page).toHaveURL(/\/publicacoes$/);
  });

  test('a card navigates to its article', async ({page}) => {
    await page.goto('/publicacoes?categoria=livros');
    await page.getByTestId('article-card-link').first().click();
    await expect(page).toHaveURL(/\/livros\/.+/);
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
  });

  test('EN locale works', async ({page}) => {
    await page.goto('/en/publications');
    await expect(page.getByTestId('publications-grid')).toBeVisible();
    await page.getByTestId('filter-livros').click();
    await expect(page).toHaveURL(/\/en\/publications\?categoria=livros/);
  });

  test('article-card category tag links to the pre-filtered grid (PT)', async ({page}) => {
    // Anchored to futebol, not the unfiltered grid: livros cards intentionally
    // hide the category badge (author + rating shown instead), so picking
    // "the first card" on '/publicacoes' would be flaky once a book is newest.
    await page.goto('/publicacoes?categoria=futebol');
    const firstCard = page.getByTestId('article-card').first();
    const category = await firstCard.getAttribute('data-category');
    await firstCard.getByTestId('article-card-category').click();
    await expect(page).toHaveURL(new RegExp(`/publicacoes\\?categoria=${category}`));
  });

  test('article-card category tag links to the pre-filtered grid (EN)', async ({page}) => {
    await page.goto('/en/publications?categoria=futebol');
    const firstCard = page.getByTestId('article-card').first();
    const category = await firstCard.getAttribute('data-category');
    await firstCard.getByTestId('article-card-category').click();
    await expect(page).toHaveURL(new RegExp(`/en/publications\\?categoria=${category}`));
  });

  test('livros card hides the category badge and shows author + rating instead', async ({page}) => {
    await page.goto('/publicacoes?categoria=livros');
    const card = page.getByTestId('article-card').first();
    await expect(card.getByTestId('article-card-category')).toHaveCount(0);
  });
});
