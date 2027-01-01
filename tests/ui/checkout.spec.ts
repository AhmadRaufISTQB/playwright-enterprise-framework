import { test, expect } from '@fixtures';
import { labels } from '@core/reporting';
import { aShippingAddress } from '@data/builders';
import { Products } from '@data/catalog';

test.describe('Checkout', () => {
  test.beforeEach(async () => {
    await labels({ epic: 'Storefront', feature: 'Checkout' });
  });

  test(
    'shows field errors for missing details and an invalid ZIP, then accepts valid details',
    { tag: '@regression' },
    async ({ checkoutPage, userApi, page }) => {
      await userApi.addToCart(Products.throwBlanket, 1);
      await checkoutPage.goto();

      await checkoutPage.placeOrder({ zip: '9021' });
      await expect(checkoutPage.fieldError('fullName')).toHaveText('Required');
      await expect(checkoutPage.fieldError('address')).toHaveText('Required');
      await expect(checkoutPage.fieldError('city')).toHaveText('Required');
      await expect(checkoutPage.fieldError('zip')).toHaveText('Enter a 5-digit ZIP code');
      await expect(page).toHaveURL(/\/checkout\.html$/);

      await checkoutPage.placeOrder(aShippingAddress().build());
      await expect(page).toHaveURL(/\/order\.html\?id=ORD-\d+$/);
    },
  );

  test('blocks checkout when the cart is empty', { tag: '@regression' }, async ({ checkoutPage }) => {
    await checkoutPage.goto();
    await expect(checkoutPage.formError).toHaveText('Your cart is empty');

    await checkoutPage.placeOrder(aShippingAddress().build());
    await expect(checkoutPage.formError).toHaveText('Your cart is empty');
  });
});
