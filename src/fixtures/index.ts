import { mergeTests } from '@playwright/test';
import { pagesTest } from './pages.fixtures';
import { a11yTest } from './a11y.fixtures';

/** The one `test` every spec imports: API, page and accessibility fixtures together. */
export const test = mergeTests(pagesTest, a11yTest);
export { expect } from './matchers';
