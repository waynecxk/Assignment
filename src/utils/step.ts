import allureReporter from '@wdio/allure-reporter';
import { stepScreenshot } from './screenshot.js';
import { logger } from './logger.js';

/**
 * Playwright-style test.step(): groups several actions into one named step.
 * The step appears as a node in the Allure report, and a screenshot is taken
 * at the end of the step (also on failure, so the report shows where it broke).
 *
 *   await step('Place order', async () => {
 *     await CheckoutScreen.expectReviewOrderLoaded();
 *     await CheckoutScreen.placeOrder();
 *     await CheckoutScreen.expectCheckoutComplete();
 *   });
 */
export async function step<T>(name: string, fn: () => Promise<T>): Promise<T> {
  allureReporter.startStep(name);
  logger.info(`STEP START: ${name}`);
  try {
    const result = await fn();
    await stepScreenshot(name.replace(/[^a-zA-Z0-9]+/g, '-'));
    logger.info(`STEP PASS: ${name}`);
    allureReporter.endStep('passed' as never);
    return result;
  } catch (error) {
    await stepScreenshot(`${name.replace(/[^a-zA-Z0-9]+/g, '-')}-FAILED`).catch(() => undefined);
    logger.error(`STEP FAIL: ${name} — ${(error as Error).message}`);
    allureReporter.endStep('failed' as never);
    throw error;
  }
}
