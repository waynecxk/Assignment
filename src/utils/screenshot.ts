import { browser } from '@wdio/globals';
import allureReporter from '@wdio/allure-reporter';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Capture a named step screenshot: saved to screenshots/<name>.png and
 * attached to the Allure report so each step is visible in the HTML report.
 * Name steps after the test case + action, e.g. "TC1-after-login".
 */
export async function stepScreenshot(name: string): Promise<void> {
  const base64 = await browser.takeScreenshot();
  await mkdir('screenshots', { recursive: true });
  await writeFile(join('screenshots', `${name}.png`), Buffer.from(base64, 'base64'));
  allureReporter.addAttachment(name, Buffer.from(base64, 'base64'), 'image/png');
}
