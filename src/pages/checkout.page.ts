import type { Locator } from '@playwright/test';
import { step } from '@core/step';
import type { Shipping } from '@data/builders';
import { BasePage } from './base.page';

export class CheckoutPage extends BasePage {
  protected readonly path = '/checkout.html';
  protected readonly title = 'checkout';

  readonly subtotal: Locator = this.page.getByTestId('checkout-subtotal');
  readonly formError: Locator = this.page.getByTestId('checkout-error');
  readonly placeOrderButton: Locator = this.page.getByTestId('place-order');

  field(name: keyof Shipping): Locator {
    return this.page.getByTestId(`ship-${name}`);
  }

  fieldError(name: keyof Shipping): Locator {
    return this.page.getByTestId(`error-${name}`);
  }

  placeOrder(shipping: Partial<Shipping>): Promise<void> {
    return step('Enter shipping details and place the order', async () => {
      for (const [key, value] of Object.entries(shipping) as [keyof Shipping, string][]) {
        await this.field(key).fill(value);
      }
      await this.placeOrderButton.click();
    });
  }
}
