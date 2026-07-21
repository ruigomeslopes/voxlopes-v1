import {test, expect} from '@playwright/test';

test('home has full SEO head (PT)', async ({page}) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/voxlopes/);
  await expect(page.locator('meta[name="description"]')).toHaveCount(1);
  await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('link[rel="alternate"][hreflang="pt"]')).toHaveCount(1);
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
});

test('thematic page (EN) has canonical + hreflang with /en prefix', async ({page}) => {
  await page.goto('/en/books');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/en\/books$/);
  await expect(page.locator('link[rel="alternate"][hreflang="pt"]')).toHaveAttribute('href', /\/livros$/);
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', /\/en\/books$/);
});

test('robots.txt disallows studio + points to sitemap', async ({request}) => {
  const res = await request.get('/robots.txt');
  expect(res.status()).toBe(200);
  const body = await res.text();
  expect(body).toContain('Disallow: /studio');
  expect(body).toMatch(/Sitemap:\s*http/);
});

test('sitemap.xml lists localized URLs', async ({request}) => {
  const res = await request.get('/sitemap.xml');
  expect(res.status()).toBe(200);
  const xml = await res.text();
  expect(xml).toContain('/livros');
  expect(xml).toContain('/en/books');
});

test('og image renders', async ({request}) => {
  const res = await request.get('/og?title=Teste&theme=futebol');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('image/png');
});
