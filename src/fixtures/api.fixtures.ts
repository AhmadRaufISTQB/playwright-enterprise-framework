import { test as base, expect } from '@playwright/test';
import { StoreApi } from '@api/store-api';
import { TestLogger } from '@core/logger';
import { aUser, type NewUser } from '@data/builders';

export interface ApiFixtures {
  /** Per-test log, attached to the report only if the test fails. */
  logger: TestLogger;
  /** API client with no session. */
  api: StoreApi;
  /** A freshly registered account, unique to this test. */
  user: NewUser;
  /** API client signed in as `user`: seed and verify data behind the UI. */
  userApi: StoreApi;
}

export const apiTest = base.extend<ApiFixtures>({
  logger: [
    // Playwright requires an object pattern here, even when the fixture needs nothing.
    // eslint-disable-next-line no-empty-pattern
    async ({}, use) => {
      const logger = new TestLogger();
      await use(logger);
      await logger.attachIfFailed();
    },
    { auto: true },
  ],

  api: async ({ request, logger }, use) => {
    await use(new StoreApi(request, logger));
  },

  user: async ({ request, logger }, use, testInfo) => {
    const user = aUser().build();
    const res = await new StoreApi(request, logger).register(user);
    expect(res.status, `register test user ${user.email}`).toBe(201);
    testInfo.annotations.push({ type: 'test user', description: user.email });
    await use(user);
  },

  userApi: async ({ request, logger, user }, use) => {
    const api = new StoreApi(request, logger);
    const res = await api.login(user.email, user.password);
    expect(res.status, `sign in test user ${user.email}`).toBe(200);
    await use(api);
  },
});
