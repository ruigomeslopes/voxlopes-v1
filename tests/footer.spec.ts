import {expect, test} from '@playwright/test';

test('footer is present with working nav links (PT)', async ({page}) => {
  await page.goto('/');
  const footer = page.getByRole('contentinfo');
  await expect(footer).toBeVisible();
  await footer.getByRole('navigation', {name: /Mundos/i}).getByRole('link', {name: /Livros/i}).click();
  await expect(page).toHaveURL(/\/livros$/);
});

test('footer renders on a thematic page (EN)', async ({page}) => {
  await page.goto('/en/books');
  await expect(page.getByRole('contentinfo')).toBeVisible();
});
