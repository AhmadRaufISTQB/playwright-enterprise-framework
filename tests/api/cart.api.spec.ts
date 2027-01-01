import { test, expect } from '@fixtures';
import { labels } from '@core/reporting';
import { Products } from '@data/catalog';

test.describe('Cart API', () => {
  test.beforeEach(async () => {
    await labels({ epic: 'API', feature: 'Cart' });
  });

  test('requires a signed-in user', { tag: ['@regression', '@security'] }, async ({ api }) => {
    for (const res of [await api.getCart(), await api.addToCart(Products.deskLamp), await api.listOrders()]) {
      expect(res.status).toBe(401);
      expect(res.body).toEqual({ error: 'Sign in required' });
    }
  });

  test(
    'adds, updates and removes items with correct totals',
    { tag: ['@smoke', '@regression'] },
    async ({ userApi }) => {
      await userApi.addToCart(Products.deskLamp, 2);
      let cart = (await userApi.addToCart(Products.hikingSocks, 1)).body;
      expect(cart.itemCount).toBe(3);
      expect(cart.subtotal).toBe(4999 * 2 + 1599);

      // Adding the same product again raises its quantity instead of adding a second line.
      cart = (await userApi.addToCart(Products.hikingSocks, 2)).body;
      expect(cart.items).toHaveLength(2);
      expect(cart.items.find((i) => i.productId === Products.hikingSocks)?.quantity).toBe(3);

      cart = (await userApi.updateCartItem(Products.deskLamp, 1)).body;
      expect(cart.subtotal).toBe(4999 + 1599 * 3);

      cart = (await userApi.removeCartItem(Products.deskLamp)).body;
      expect(cart.items.map((i) => i.productId)).toEqual([Products.hikingSocks]);
      expect((await userApi.getCart()).body).toEqual(cart);
    },
  );

  test('enforces quantity limits and available stock', { tag: '@regression' }, async ({ userApi }) => {
    for (const quantity of [0, -1, 11, 1.5]) {
      expect
        .soft((await userApi.addToCart(Products.deskLamp, quantity)).status, `quantity ${quantity}`)
        .toBe(400);
    }
    expect((await userApi.addToCart('p-unknown', 1)).status).toBe(404);

    // The headlamp has 3 in stock.
    expect((await userApi.addToCart(Products.headlamp, 3)).status).toBe(200);
    const over = await userApi.addToCart(Products.headlamp, 1);
    expect(over.status).toBe(409);
    expect(over.body).toEqual({ error: 'Only 3 in stock' });
  });
});
