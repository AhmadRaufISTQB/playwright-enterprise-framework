import type { Locator } from '@playwright/test';
import { step } from '@core/step';
import { BasePage } from './base.page';

export class CartPage extends BasePage {
  protected readonly path = '/cart.html';
  protected readonly title = 'the cart';

  readonly lines: Locator = this.page.getByTestId('cart-line');
  readonly subtotal: Locator = this.page.getByTestId('cart-subtotal');
  readonly empty: Locator = this.page.getByTestId('cart-empty');
  readonly checkoutButton: Locator = this.page.getByTestId('checkout-button');

  line(name: string): Locator {
    return this.lines.filter({ has: this.page.getByTestId('line-name').getByText(name, { exact: true }) });
  }

  lineTotal(name: string): Locator {
    return this.line(name).getByTestId('line-total');
  }

  setQuantity(name: string, quantity: number): Promise<void> {
    return step(`Set quantity of "${name}" to ${quantity}`, async () => {
      const input = this.line(name).getByTestId('line-quantity');
      await input.fill(String(quantity));
      await input.press('Enter');
      await input.blur();
    });
  }

  remove(name: string): Promise<void> {
    return step(`Remove "${name}" from the cart`, () => this.line(name).getByTestId('line-remove').click());
  }

  checkout(): Promise<void> {
    return step('Go to checkout', () => this.checkoutButton.click());
  }
}
