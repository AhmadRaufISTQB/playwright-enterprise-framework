import { test, expect } from '@fixtures';
import { labels } from '@core/reporting';
import { Products } from '@data/catalog';
import { formatCents } from '@utils/money';

test.describe('Cart', () => {
  test.beforeEach(async ({ userApi }) => {
    await labels({ epic: 'Storefront', feature: 'Cart' });
    // Seed through the API: faster and more reliable than clicking through the catalog.
    await userApi.addToCart(Products.deskLamp, 1);
    await userApi.addToCart(Products.waterBottle, 2);
  });

  test('changes a quantity and recalculates the totals', { tag: '@regression' }, async ({ cartPage }) => {
    await cartPage.goto();
    await expect(cartPage.lines).toHaveCount(2);
    await expect(cartPage.subtotal).toHaveText(formatCents(4999 + 2499 * 2));

    await cartPage.setQuantity('Oak Desk Lamp', 3);
    await expect(cartPage.lineTotal('Oak Desk Lamp')).toHaveText(formatCents(4999 * 3));
    await expect(cartPage.subtotal).toHaveText(formatCents(4999 * 3 + 2499 * 2));
    await expect(cartPage.header.cartCount).toHaveText('5');
  });

  test(
    'removes every line and shows the empty cart',
    { tag: '@regression' },
    async ({ cartPage, userApi }) => {
      await cartPage.goto();
      await cartPage.remove('Oak Desk Lamp');
      await expect(cartPage.lines).toHaveCount(1);
      await cartPage.remove('Insulated Water Bottle');

      await expect(cartPage.empty).toBeVisible();
      await expect(cartPage.checkoutButton).toBeHidden();
      await expect(cartPage.header.cartCount).toHaveText('0');
      expect((await userApi.getCart()).body.items).toEqual([]);
    },
  );
});
