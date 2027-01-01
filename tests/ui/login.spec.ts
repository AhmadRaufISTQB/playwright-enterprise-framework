import { test, expect } from '@fixtures';
import { env } from '@config/env';
import { allure, labels } from '@core/reporting';

test.describe('Sign in', () => {
  test.beforeEach(async () => {
    await labels({ epic: 'Storefront', feature: 'Sign in' });
  });

  test(
    'signs in, shows the account name and signs out',
    { tag: ['@smoke', '@regression'] },
    async ({ loginPage, page, user }) => {
      await allure.severity('blocker');
      await loginPage.goto();
      await loginPage.signIn(user.email, user.password);

      await expect(page).toHaveURL(/\/products\.html$/);
      await expect(loginPage.header.userName).toHaveText(user.name);

      await loginPage.header.signOut();
      await expect(page).toHaveURL(/\/login\.html$/);
    },
  );

  const rejected = [
    {
      name: 'a wrong password',
      ...env.users.standard,
      password: 'wrong-password',
      message: 'Email or password is incorrect',
    },
    {
      name: 'an unknown email',
      email: 'nobody@lumen.test',
      password: 'whatever1',
      message: 'Email or password is incorrect',
    },
    { name: 'a locked account', ...env.users.locked, message: 'This account is locked' },
  ];

  for (const c of rejected) {
    test(
      `shows an error and stays signed out for ${c.name}`,
      { tag: '@regression' },
      async ({ loginPage, page }) => {
        await loginPage.goto();
        await loginPage.signIn(c.email, c.password);

        await expect(loginPage.error).toHaveText(c.message);
        await expect(page).toHaveURL(/\/login\.html$/);
      },
    );
  }

  test(
    'sends a signed-out visitor to sign in, then back to the page they asked for',
    { tag: '@regression' },
    async ({ page, loginPage, user }) => {
      await page.goto('/orders.html');
      await expect(page).toHaveURL(/\/login\.html\?next=%2Forders\.html$/);

      await loginPage.signIn(user.email, user.password);
      await expect(page).toHaveURL(/\/orders\.html$/);
      await expect(loginPage.heading).toHaveText('Your orders');
    },
  );
});
