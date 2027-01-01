import type { Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class OrdersPage extends BasePage {
  protected readonly path = '/orders.html';
  protected readonly title = 'order history';

  readonly rows: Locator = this.page.getByTestId('order-row');
  readonly empty: Locator = this.page.getByTestId('orders-empty');

  row(orderId: string): Locator {
    return this.rows.filter({ hasText: orderId });
  }
}
