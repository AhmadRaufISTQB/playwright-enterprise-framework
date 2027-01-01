import { test, expect } from '@fixtures';
import { labels } from '@core/reporting';

/**
 * Network mocking: forces failures the real back end cannot easily produce on demand,
 * and checks the shopper is never left with a blank or broken page.
 */
test.describe('Resilience', () => {
  test.beforeEach(async () => {
    await labels({ epic: 'Storefront', feature: 'Resilience' });
  });

  test(
    'shows an error when the catalog fails to load, and recovers on retry',
    { tag: '@regression' },
    async ({ productsPage, page }) => {
      let failNext = true;
      await page.route('**/api/products*', async (route) => {
        if (failNext) {
          failNext = false;
          await route.fulfill({ status: 503, json: { error: 'Service unavailable' } });
        } else {
          await route.continue();
        }
      });

      await productsPage.goto();
      await expect(productsPage.loadError).toBeVisible();
      await expect(productsPage.cards).toHaveCount(0);

      await productsPage.retry.click();
      await expect(productsPage.loadError).toBeHidden();
      await expect(productsPage.cards.first()).toBeVisible();
    },
  );

  test(
    'renders whatever the API returns: a one-product catalog',
    { tag: '@regression' },
    async ({ productsPage, page }) => {
      await page.route('**/api/products*', (route) =>
        route.fulfill({
          json: {
            items: [{ id: 'p-999', name: 'Mocked Product', category: 'home', price: 1234, stock: 1 }],
            total: 1,
          },
        }),
      );

      await productsPage.goto();
      await expect(productsPage.names).toHaveText(['Mocked Product']);
      await expect(productsPage.prices).toHaveText(['$12.34']);
      await expect(productsPage.resultCount).toHaveText('1 products');
    },
  );

  test(
    'sends a shopper whose session expired back to sign in',
    { tag: '@regression' },
    async ({ cartPage, page }) => {
      await page.route('**/api/cart', (route) =>
        route.fulfill({ status: 401, json: { error: 'Sign in required' } }),
      );

      await cartPage.goto();
      await expect(page).toHaveURL(/\/login\.html\?next=%2Fcart\.html$/);
    },
  );
});
