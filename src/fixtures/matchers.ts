import { expect as baseExpect } from '@playwright/test';
import type { z } from 'zod';

/** Custom matchers shared by every test. */
export const expect = baseExpect.extend({
  toMatchSchema(received: unknown, schema: z.ZodType) {
    const result = schema.safeParse(received);
    return {
      pass: result.success,
      name: 'toMatchSchema',
      message: () =>
        result.success
          ? 'Expected the value not to match the schema'
          : `Value does not match the schema:\n${result.error.issues
              .map((i) => `  ${i.path.join('.') || '(root)'}: ${i.message}`)
              .join('\n')}`,
    };
  },

  /** Passes when the API call finished within `maxMs` milliseconds. */
  toRespondWithin(received: { durationMs: number }, maxMs: number) {
    const pass = received.durationMs <= maxMs;
    return {
      pass,
      name: 'toRespondWithin',
      message: () => `Expected a response within ${maxMs} ms, took ${received.durationMs} ms`,
    };
  },
});
