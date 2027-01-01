import type { Locator, Page } from '@playwright/test';
import { step } from '@core/step';
import { HeaderComponent } from './components/header.component';

/** Shared behaviour for every page object. Locators only, no assertions. */
export abstract class BasePage {
  readonly header: HeaderComponent;
  protected abstract readonly path: string;
  protected abstract readonly title: string;

  constructor(readonly page: Page) {
    this.header = new HeaderComponent(page);
  }

  async goto(query = ''): Promise<void> {
    await step(`Open ${this.title}`, async () => {
      await this.page.goto(`${this.path}${query}`);
    });
  }

  get heading(): Locator {
    return this.page.getByRole('heading', { level: 1 });
  }

  get toast(): Locator {
    return this.page.getByTestId('toast');
  }
}
