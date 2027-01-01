import 'dotenv/config';
import { z } from 'zod';

/** Environment profiles. Add one here and select it with TEST_ENV. */
const PROFILES = {
  local: { baseURL: 'http://localhost:3100', startLocalApp: true },
  staging: { baseURL: 'https://staging.lumen-market.example', startLocalApp: false },
} as const;

const flag = z
  .string()
  .optional()
  .transform((v) => v === '1' || v === 'true');

const schema = z.object({
  TEST_ENV: z.enum(['local', 'staging']).default('local'),
  BASE_URL: z.string().url().optional(),
  STANDARD_USER_EMAIL: z.string().email().default('shopper@lumen.test'),
  STANDARD_USER_PASSWORD: z.string().min(1).default('Passw0rd!'),
  CI: flag,
  CROSS_BROWSER: flag,
  QUARANTINE: flag,
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  // Fail fast with a readable message rather than confusing test failures later.
  throw new Error(`Invalid test configuration:\n${parsed.error.toString()}`);
}

const raw = parsed.data;
const profile = PROFILES[raw.TEST_ENV];

export const env = {
  name: raw.TEST_ENV,
  baseURL: raw.BASE_URL ?? profile.baseURL,
  startLocalApp: profile.startLocalApp && !raw.BASE_URL,
  isCI: raw.CI,
  crossBrowser: raw.CROSS_BROWSER,
  includeQuarantined: raw.QUARANTINE,
  users: {
    standard: { email: raw.STANDARD_USER_EMAIL, password: raw.STANDARD_USER_PASSWORD },
    locked: { email: 'locked@lumen.test', password: 'Passw0rd!' },
  },
} as const;
