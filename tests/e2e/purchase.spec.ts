import { test, expect } from '@fixtures';
import { allure, labels } from '@core/reporting';
import { aShippingAddress } from '@data/builders';
import { expectedTotals, formatCents } from '@utils/money';

test.describe('Purchase journey', () => {
  test(
    'a shopper finds products, checks out and sees the order in their history',
    { tag: ['@smoke', '@e2e'] },
    async ({ productsPage, cartPage, checkoutPage, orderPage, ordersPage, userApi, page }) => {
      await labels({
        epic: 'Storefront',
        feature: 'Purchase',
        story: 'Buy and track an order',
        severity: 'blocker',
      });
      await allure.description(
        'The revenue path end to end: search, add to cart, review, pay, confirm, and find the order again. ' +
          'Totals are checked against an independent calculation and against the stored order.',
      );

      const subtotal = 2899 + 3299;
      const totals = expectedTotals(subtotal);
      const shipping = aShippingAddress().build();

      await test.step('Find and add two products', async () => {
        await productsPage.goto();
        await productsPage.searchFor('pour-over');
        await productsPage.addToCart('Ceramic Pour-Over Set');
        await expect(productsPage.header.cartCount).toHaveText('1');

        await productsPage.searchFor('');
        await productsPage.filterBy('outdoor');
        await productsPage.addToCart('Trail Headlamp');
        await expect(productsPage.header.cartCount).toHaveText('2');
      });

      await test.step('Review the cart', async () => {
        await productsPage.header.openCart();
        await expect(cartPage.lines).toHaveCount(2);
        await expect(cartPage.subtotal).toHaveText(formatCents(subtotal));
        await cartPage.checkout();
      });

      await test.step('Pay', async () => {
        await expect(checkoutPage.subtotal).toHaveText(formatCents(subtotal));
        await checkoutPage.placeOrder(shipping);
        await expect(page).toHaveURL(/\/order\.html\?id=ORD-\d+$/);
      });

      const orderId = await test.step('Check the confirmation', async () => {
        await expect(orderPage.status).toHaveText('CONFIRMED');
        await expect(orderPage.subtotal).toHaveText(formatCents(totals.subtotal));
        await expect(orderPage.shipping).toHaveText(formatCents(totals.shipping));
        await expect(orderPage.tax).toHaveText(formatCents(totals.tax));
        await expect(orderPage.total).toHaveText(formatCents(totals.total));
        await test
          .info()
          .attach('confirmation.png', { body: await page.screenshot(), contentType: 'image/png' });
        return (await orderPage.orderId.textContent()) ?? '';
      });

      await test.step('The order is stored and listed in the history', async () => {
        const stored = (await userApi.getOrder(orderId)).body;
        expect(stored.shipping).toEqual(shipping);
        expect(stored.total).toBe(totals.total);
        expect((await userApi.getCart()).body.items).toEqual([]);

        await orderPage.header.openOrders();
        await expect(ordersPage.rows).toHaveCount(1);
        await expect(ordersPage.row(orderId)).toContainText(formatCents(totals.total));
        await expect(ordersPage.header.cartCount).toHaveText('0');
      });
    },
  );
});
