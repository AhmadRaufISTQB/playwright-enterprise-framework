import type { Locator } from '@playwright/test';
import { step } from '@core/step';
import { BasePage } from './base.page';

export type Category = '' | 'home' | 'kitchen' | 'outdoor';
export type SortOrder = '' | 'price-asc' | 'price-desc';

export class ProductsPage extends BasePage {
  protected readonly path = '/products.html';
  protected readonly title = 'the catalog';

  readonly search: Locator = this.page.getByTestId('search-input');
  readonly category: Locator = this.page.getByTestId('category-filter');
  readonly sort: Locator = this.page.getByTestId('sort-select');
  readonly cards: Locator = this.page.getByTestId('product-card');
  readonly names: Locator = this.cards.getByTestId('product-name');
  readonly prices: Locator = this.cards.getByTestId('product-price');
  readonly categories: Locator = this.cards.getByTestId('product-category');
  readonly resultCount: Locator = this.page.getByTestId('result-count');
  readonly emptyResults: Locator = this.page.getByTestId('empty-results');
  readonly loadError: Locator = this.page.getByTestId('products-error');
  readonly retry: Locator = this.page.getByTestId('products-retry');

  card(name: string): Locator {
    return this.cards.filter({ has: this.page.getByTestId('product-name').getByText(name, { exact: true }) });
  }

  searchFor(term: string): Promise<void> {
    return step(`Search for "${term}"`, () => this.search.fill(term));
  }

  filterBy(category: Category): Promise<void> {
    return step(`Filter by category "${category || 'all'}"`, async () => {
      await this.category.selectOption(category);
    });
  }

  sortBy(order: SortOrder): Promise<void> {
    return step(`Sort by "${order || 'featured'}"`, async () => {
      await this.sort.selectOption(order);
    });
  }

  addToCart(name: string): Promise<void> {
    return step(`Add "${name}" to the cart`, () => this.card(name).getByTestId('add-to-cart').click());
  }
}
