import { request, type FullConfig } from '@playwright/test';

/**
 * Runs once before all tests: confirms the store is up and healthy,
 * so an environment outage fails in seconds with one clear message.
 */
export default async function globalSetup(config: FullConfig): Promise<void> {
  const baseURL = config.projects[0]?.use.baseURL;
  if (!baseURL) return;
  const ctx = await request.newContext({ baseURL });
  try {
    const res = await ctx.get('/api/health');
    if (!res.ok()) throw new Error(`Health check failed: ${res.status()} ${await res.text()}`);
  } finally {
    await ctx.dispose();
  }
}
