import { test, expect } from '@fixtures';
import { labels } from '@core/reporting';
import { parseMoney } from '@utils/money';

test.describe('Catalog', () => {
  test.beforeEach(async ({ productsPage }) => {
    await labels({ epic: 'Storefront', feature: 'Catalog' });
    await productsPage.goto();
    await expect(productsPage.cards.first()).toBeVisible();
  });

  test(
    'searches the catalog and shows an empty state when nothing matches',
    { tag: ['@smoke', '@regression'] },
    async ({ productsPage }) => {
      await productsPage.searchFor('skillet');
      await expect(productsPage.names).toHaveText(['Cast Iron Skillet']);
      await expect(productsPage.resultCount).toHaveText('1 products');

      await productsPage.searchFor('no-such-thing');
      await expect(productsPage.cards).toHaveCount(0);
      await expect(productsPage.emptyResults).toBeVisible();
    },
  );

  test('filters by category and sorts by price', { tag: '@regression' }, async ({ productsPage, api }) => {
    await productsPage.filterBy('outdoor');
    const outdoor = (await api.listProducts({ category: 'outdoor' })).body.items.map((p) => p.name);
    await expect(productsPage.names).toHaveText(outdoor);
    await expect(productsPage.categories).toHaveText(outdoor.map(() => 'outdoor'));

    await productsPage.filterBy('');
    await productsPage.sortBy('price-asc');
    await expect(productsPage.cards).toHaveCount((await api.listProducts()).body.total);
    const prices = (await productsPage.prices.allTextContents()).map(parseMoney);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test(
    'adds products to the cart and updates the cart badge',
    { tag: ['@smoke', '@regression'] },
    async ({ productsPage, userApi }) => {
      await productsPage.addToCart('Oak Desk Lamp');
      await expect(productsPage.toast).toHaveText('Oak Desk Lamp added to cart');
      await expect(productsPage.header.cartCount).toHaveText('1');

      await productsPage.addToCart('Wool Hiking Socks');
      await expect(productsPage.header.cartCount).toHaveText('2');

      // The screen and the back end agree.
      const cart = (await userApi.getCart()).body;
      expect(cart.items.map((i) => i.name).sort()).toEqual(['Oak Desk Lamp', 'Wool Hiking Socks']);
    },
  );
});
