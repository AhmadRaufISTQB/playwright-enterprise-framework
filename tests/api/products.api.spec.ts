import { test, expect } from '@fixtures';
import { ProductListSchema } from '@api/schemas';
import { labels } from '@core/reporting';
import { Products } from '@data/catalog';

test.describe('Products API', () => {
  test.beforeEach(async () => {
    await labels({ epic: 'API', feature: 'Catalog' });
  });

  test('lists the catalog without signing in', { tag: ['@smoke', '@regression'] }, async ({ api }) => {
    const res = await api.listProducts();
    expect(res.status).toBe(200);
    expect(res.body).toMatchSchema(ProductListSchema);
    expect(res.body.total).toBe(res.body.items.length);
    expect(res.body.total).toBeGreaterThan(0);
    expect(res).toRespondWithin(500);
  });

  test('filters by search term and category, and sorts by price', { tag: '@regression' }, async ({ api }) => {
    const search = await api.listProducts({ q: 'LAMP' });
    expect(search.body.items.length).toBeGreaterThan(0);
    for (const p of search.body.items) expect.soft(p.name.toLowerCase()).toContain('lamp');

    const kitchen = await api.listProducts({ category: 'kitchen' });
    expect(kitchen.body.total).toBeGreaterThan(0);
    expect(new Set(kitchen.body.items.map((p) => p.category))).toEqual(new Set(['kitchen']));

    const asc = (await api.listProducts({ sort: 'price-asc' })).body.items.map((p) => p.price);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    const desc = (await api.listProducts({ sort: 'price-desc' })).body.items.map((p) => p.price);
    expect(desc).toEqual([...desc].sort((a, b) => b - a));
  });

  test('returns an empty list when nothing matches', { tag: '@regression' }, async ({ api }) => {
    const res = await api.listProducts({ q: 'no-such-product-xyz' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ items: [], total: 0 });
  });

  test('gets one product and returns 404 for an unknown id', { tag: '@regression' }, async ({ api }) => {
    const found = await api.getProduct(Products.deskLamp);
    expect(found.status).toBe(200);
    expect(found.body).toMatchObject({ id: Products.deskLamp, name: 'Oak Desk Lamp', price: 4999 });

    const missing = await api.getProduct('p-does-not-exist');
    expect(missing.status).toBe(404);
    expect(missing.body).toEqual({ error: 'Product not found' });
  });
});
