import type { Locator, Page } from '@playwright/test';
import { step } from '@core/step';

/** The site header, shared by every signed-in page. */
export class HeaderComponent {
  readonly cartCount: Locator;
  readonly userName: Locator;
  readonly ordersLink: Locator;
  readonly cartLink: Locator;
  readonly signOutButton: Locator;

  constructor(page: Page) {
    const root = page.locator('#site-header');
    this.cartCount = root.getByTestId('cart-count');
    this.userName = root.getByTestId('user-name');
    this.ordersLink = root.getByTestId('nav-orders');
    this.cartLink = root.getByTestId('nav-cart');
    this.signOutButton = root.getByTestId('logout');
  }

  openCart(): Promise<void> {
    return step('Open the cart', () => this.cartLink.click());
  }

  openOrders(): Promise<void> {
    return step('Open order history', () => this.ordersLink.click());
  }

  signOut(): Promise<void> {
    return step('Sign out', () => this.signOutButton.click());
  }
}
