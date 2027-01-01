import { test, expect } from '@fixtures';
import { labels } from '@core/reporting';
import { Products } from '@data/catalog';

/** WCAG 2.1 AA scans of every key screen. Any new violation fails the build. */
test.describe('Accessibility', () => {
  test.beforeEach(async () => {
    await labels({ epic: 'Quality', feature: 'Accessibility (WCAG 2.1 AA)' });
  });

  test(
    'sign-in page has no violations, including the error state',
    { tag: ['@a11y', '@regression'] },
    async ({ loginPage, expectNoA11yViolations }) => {
      await loginPage.goto();
      await expectNoA11yViolations();

      await loginPage.signIn('nobody@lumen.test', 'wrong-password');
      await expect(loginPage.error).toBeVisible();
      await expectNoA11yViolations();
    },
  );

  test(
    'catalog, cart and checkout have no violations',
    { tag: ['@a11y', '@regression'] },
    async ({ productsPage, cartPage, checkoutPage, userApi, expectNoA11yViolations }) => {
      await productsPage.goto();
      await expect(productsPage.cards.first()).toBeVisible();
      await expectNoA11yViolations();

      await userApi.addToCart(Products.deskLamp, 1);
      await cartPage.goto();
      await expect(cartPage.lines).toHaveCount(1);
      await expectNoA11yViolations();

      await checkoutPage.goto();
      await expect(checkoutPage.subtotal).not.toBeEmpty();
      await expectNoA11yViolations();
    },
  );
});
