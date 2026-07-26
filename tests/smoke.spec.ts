import {expect, test} from '@playwright/test';

test('home renders in PT at / (default locale, no prefix)', async ({page}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', {level: 1})).toContainText('Rui Lopes');
});

test('home renders in EN at /en', async ({page}) => {
  await page.goto('/en');
  await expect(page.getByRole('heading', {level: 1})).toContainText('Rui Lopes');
});

test('design tokens are applied (accent on the headline name)', async ({page}) => {
  await page.goto('/');
  // The hero headline colours "Lopes" with the accent token. Nocturno is
  // dark-first (ADR 010): the default-theme brand accent is orange #FF6A1A.
  const accentName = page.getByRole('heading', {level: 1}).locator('em');
  await expect(accentName).toHaveCSS('color', 'rgb(255, 106, 26)');
});
