import { test, expect } from '@fixtures';
import { OrderSchema } from '@api/schemas';
import { StoreApi } from '@api/store-api';
import { allure, labels } from '@core/reporting';
import { aShippingAddress, aUser } from '@data/builders';
import { Products } from '@data/catalog';
import { expectedTotals } from '@utils/money';

test.describe('Orders API', () => {
  test.beforeEach(async () => {
    await labels({ epic: 'API', feature: 'Orders' });
  });

  test(
    'places an order with correct totals and empties the cart',
    { tag: ['@smoke', '@regression'] },
    async ({ userApi }) => {
      await allure.story('Place an order');
      await allure.severity('critical');
      await userApi.addToCart(Products.skillet, 1);
      await userApi.addToCart(Products.cuttingBoard, 2);
      const shipping = aShippingAddress().build();

      const res = await userApi.placeOrder(shipping);
      expect(res.status).toBe(201);
      expect(res.body).toMatchSchema(OrderSchema);

      const expected = expectedTotals(3999 + 1899 * 2);
      expect(res.body).toMatchObject({
        subtotal: expected.subtotal,
        shippingCost: expected.shipping,
        tax: expected.tax,
        total: expected.total,
        shipping,
      });
      expect((await userApi.getCart()).body.items).toEqual([]);
      expect((await userApi.listOrders()).body.items.map((o) => o.id)).toEqual([res.body.id]);
    },
  );

  test('rejects an empty cart and invalid shipping details', { tag: '@regression' }, async ({ userApi }) => {
    const empty = await userApi.placeOrder(aShippingAddress().build());
    expect(empty.status).toBe(400);
    expect(empty.body).toEqual({ error: 'Your cart is empty' });

    await userApi.addToCart(Products.waterBottle, 1);
    const bad = await userApi.placeOrder(aShippingAddress().with({ fullName: '', zip: '12ab' }).build());
    expect(bad.status).toBe(400);
    expect(bad.body).toEqual({
      error: 'Validation failed',
      details: { fullName: 'Required', zip: 'Enter a 5-digit ZIP code' },
    });
    // A rejected order must leave the cart untouched.
    expect((await userApi.getCart()).body.itemCount).toBe(1);
  });

  test(
    "never exposes one user's orders to another",
    { tag: ['@regression', '@security'] },
    async ({ userApi, api, request, logger }) => {
      await allure.story('Data isolation');
      await allure.severity('critical');
      await userApi.addToCart(Products.pourOverSet, 1);
      const order = (await userApi.placeOrder(aShippingAddress().build())).body;

      const other = aUser().build();
      await api.register(other);
      const otherApi = new StoreApi(request, logger);
      await otherApi.login(other.email, other.password);

      expect((await otherApi.getOrder(order.id)).status).toBe(404);
      expect((await otherApi.listOrders()).body.items).toEqual([]);
    },
  );
});
