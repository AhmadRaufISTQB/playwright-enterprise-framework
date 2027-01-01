import { test } from '@playwright/test';

/**
 * Runs `body` as a named, boxed step. Steps appear in the Playwright and Allure reports,
 * and a failure inside one points at the test line that called it, not at framework internals.
 */
export function step<T>(title: string, body: () => Promise<T>): Promise<T> {
  return test.step(title, body, { box: true });
}
