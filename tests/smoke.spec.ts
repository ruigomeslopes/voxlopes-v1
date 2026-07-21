import {expect, test} from '@playwright/test';

test('home renders in PT at / (default locale, no prefix)', async ({page}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', {level: 1})).toContainText('Reflexões');
});

test('home renders in EN at /en', async ({page}) => {
  await page.goto('/en');
  await expect(page.getByRole('heading', {level: 1})).toContainText('Reflections');
});

test('design tokens are applied (accent on premium links)', async ({page}) => {
  await page.goto('/');
  // The hero's premium links use the accent token. Nocturno is dark-first
  // (ADR 010): the default-theme brand accent is orange #FF6A1A.
  const accentLink = page.getByRole('link', {name: 'livros', exact: true});
  await expect(accentLink).toHaveCSS('color', 'rgb(255, 106, 26)');
});
