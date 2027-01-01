import type { Locator } from '@playwright/test';
import { step } from '@core/step';
import { BasePage } from './base.page';

export class LoginPage extends BasePage {
  protected readonly path = '/login.html';
  protected readonly title = 'the sign-in page';

  readonly email: Locator = this.page.getByTestId('login-email');
  readonly password: Locator = this.page.getByTestId('login-password');
  readonly submit: Locator = this.page.getByTestId('login-submit');
  readonly error: Locator = this.page.getByTestId('login-error');

  signIn(email: string, password: string): Promise<void> {
    return step(`Sign in as ${email}`, async () => {
      await this.email.fill(email);
      await this.password.fill(password);
      await this.submit.click();
    });
  }
}
