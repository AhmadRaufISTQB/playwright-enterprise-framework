import * as allure from 'allure-js-commons';

export type Severity = 'blocker' | 'critical' | 'normal' | 'minor' | 'trivial';

/**
 * Groups tests in the Allure report by business area (Behaviors tab)
 * and sets how serious a failure would be.
 */
export async function labels(opts: {
  epic: string;
  feature: string;
  story?: string;
  severity?: Severity;
}): Promise<void> {
  await allure.epic(opts.epic);
  await allure.feature(opts.feature);
  if (opts.story) await allure.story(opts.story);
  // Allure treats a test without a severity as 'normal'.
  if (opts.severity) await allure.severity(opts.severity);
  await allure.owner('Ahmad Rauf');
}

export { allure };
