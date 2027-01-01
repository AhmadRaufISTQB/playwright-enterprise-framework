import type { Locator } from '@playwright/test';
import { BasePage } from './base.page';

/** Order confirmation and detail page. */
export class OrderPage extends BasePage {
  protected readonly path = '/order.html';
  protected readonly title = 'the order page';

  readonly orderId: Locator = this.page.getByTestId('order-id');
  readonly status: Locator = this.page.getByTestId('order-status');
  readonly subtotal: Locator = this.page.getByTestId('order-subtotal');
  readonly shipping: Locator = this.page.getByTestId('order-shipping');
  readonly tax: Locator = this.page.getByTestId('order-tax');
  readonly total: Locator = this.page.getByTestId('order-total');

  open(orderId: string): Promise<void> {
    return this.goto(`?id=${encodeURIComponent(orderId)}`);
  }
}
