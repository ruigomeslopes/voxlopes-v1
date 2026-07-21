import {expect, test} from '@playwright/test';

test.describe('contact modal (desktop)', () => {
  test.use({viewport: {width: 1280, height: 900}});

  test('opens from the dock and closes via X, Escape, and backdrop', async ({page}) => {
    await page.goto('/');
    await expect(page.getByTestId('dock')).toBeVisible();

    await page.getByRole('button', {name: 'Contactos'}).click();
    await expect(page.getByTestId('contact-modal')).toBeVisible();
    await page.getByTestId('contact-close').click();
    await expect(page.getByTestId('contact-modal')).toHaveCount(0);

    await page.getByRole('button', {name: 'Contactos'}).click();
    await expect(page.getByTestId('contact-modal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('contact-modal')).toHaveCount(0);

    await page.getByRole('button', {name: 'Contactos'}).click();
    await expect(page.getByTestId('contact-modal')).toBeVisible();
    await page.getByTestId('contact-backdrop').click({position: {x: 10, y: 10}});
    await expect(page.getByTestId('contact-modal')).toHaveCount(0);
  });

  test('copy-to-clipboard shows the copied feedback', async ({page, context}) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');
    await expect(page.getByTestId('dock')).toBeVisible();
    await page.getByRole('button', {name: 'Contactos'}).click();
    await page.getByTestId('copy-email').click();
    await expect(page.getByTestId('copy-email')).toHaveAttribute('title', 'Copiado!');
  });

  test('invalid form shows errors and sends no request', async ({page}) => {
    await page.goto('/');
    await expect(page.getByTestId('dock')).toBeVisible();
    let requested = false;
    await page.route('**/api/contact', (route) => {
      requested = true;
      return route.fulfill({status: 200, body: JSON.stringify({ok: true})});
    });
    await page.getByRole('button', {name: 'Contactos'}).click();
    await page.getByTestId('contact-send').click();
    await expect(page.getByText('Indica o teu nome.')).toBeVisible();
    await expect(page.getByTestId('contact-modal')).toBeVisible();
    expect(requested).toBe(false);

    // The invalid field is flagged and its aria-describedby resolves to the visible error.
    const nameInput = page.getByTestId('contact-name');
    await expect(nameInput).toHaveAttribute('aria-invalid', 'true');
    const describedBy = await nameInput.getAttribute('aria-describedby');
    expect(describedBy).toBe('name-error');
    await expect(page.locator(`#${describedBy}`)).toHaveText('Indica o teu nome.');
  });

  test('valid form submits, shows success, and the modal auto-closes', async ({page}) => {
    await page.goto('/');
    await expect(page.getByTestId('dock')).toBeVisible();
    await page.route('**/api/contact', (route) =>
      route.fulfill({status: 200, body: JSON.stringify({ok: true})})
    );
    await page.getByRole('button', {name: 'Contactos'}).click();
    await page.getByTestId('contact-name').fill('Rui');
    await page.getByTestId('contact-email').fill('rui@example.com');
    await page.getByTestId('contact-message').fill('Hello there, this is a test message.');
    await page.getByTestId('contact-send').click();
    await expect(page.getByTestId('contact-success')).toBeVisible();
    await expect(page.getByTestId('contact-modal')).toHaveCount(0, {timeout: 4000});
  });
});

test.describe('contact modal (mobile)', () => {
  test.use({viewport: {width: 375, height: 800}});

  test('opens from the mobile-hero dock', async ({page}) => {
    await page.goto('/');
    await expect(page.getByTestId('dock')).toHaveAttribute('data-variant', 'mobile-hero');
    await page.getByRole('button', {name: 'Contactos'}).click();
    await expect(page.getByTestId('contact-modal')).toBeVisible();
  });
});
