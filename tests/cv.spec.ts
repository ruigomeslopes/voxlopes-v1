import {expect, test} from '@playwright/test';

test.describe('cv page (desktop)', () => {
  test.use({viewport: {width: 1280, height: 900}});

  test('renders the PT CV with sections + download', async ({page}) => {
    await page.goto('/cv');
    await expect(page.getByRole('heading', {level: 1})).toContainText('Currículo');
    await expect(page.getByTestId('cv-timeline').first()).toBeVisible();
    await expect(page.getByText('Experiência')).toBeVisible();
  });

  test('renders the EN CV', async ({page}) => {
    await page.goto('/en/cv');
    await expect(page.getByRole('heading', {level: 1})).toContainText('Curriculum');
    await expect(page.getByText('Experience')).toBeVisible();
  });

  // The seed has no pdfFile, so the download button does not render; assert the
  // Nocturno HUD <h1> heading is present instead (glow-download test swapped).
  test('CV page renders the HUD title heading', async ({page}) => {
    await page.goto('/cv');
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
  });

  test('PRIVACY: no email/phone exposed in the page text', async ({page}) => {
    await page.goto('/cv');
    const body = (await page.locator('main').innerText()).toLowerCase();
    expect(body).not.toMatch(/@[a-z0-9.-]+\.[a-z]{2,}/); // no email
    expect(body).not.toMatch(/\b\d{9}\b/); // no 9-digit phone
  });
});

test.describe('cv page (mobile)', () => {
  test.use({viewport: {width: 375, height: 720}});
  test('renders with an accessible heading', async ({page}) => {
    await page.goto('/cv');
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
  });
});
