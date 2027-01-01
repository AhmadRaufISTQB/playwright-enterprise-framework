import { apiTest } from './api.fixtures';
import { CartPage, CheckoutPage, LoginPage, OrderPage, OrdersPage, ProductsPage } from '@pages/index';

export interface PageFixtures {
  /** Puts `user`'s session into the browser before any page loads: UI tests skip the login form. */
  session: void;
  loginPage: LoginPage;
  productsPage: ProductsPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  orderPage: OrderPage;
  ordersPage: OrdersPage;
}

export const pagesTest = apiTest.extend<PageFixtures>({
  session: async ({ context, userApi, user }, use) => {
    await context.addInitScript(
      ({ token, profile }) => {
        window.localStorage.setItem('lumen.token', token);
        window.localStorage.setItem('lumen.user', JSON.stringify(profile));
      },
      { token: userApi.authToken as string, profile: { email: user.email, name: user.name } },
    );
    await use();
  },

  // Signed out: the login page is where a session starts.
  loginPage: async ({ page }, use) => use(new LoginPage(page)),

  // Signed in.
  productsPage: async ({ page, session: _ }, use) => use(new ProductsPage(page)),
  cartPage: async ({ page, session: _ }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page, session: _ }, use) => use(new CheckoutPage(page)),
  orderPage: async ({ page, session: _ }, use) => use(new OrderPage(page)),
  ordersPage: async ({ page, session: _ }, use) => use(new OrdersPage(page)),
});
