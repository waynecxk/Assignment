import { $, browser } from '@wdio/globals';

/**
 * Shared helpers. Rules for this framework:
 * - Locators live only in screen objects, never in specs.
 * - Explicit waits only — no browser.pause() / sleeps.
 * - This is the NATIVE Android build (com.saucelabs.mydemoapp.android
 *   v2.2.0), not the React Native demo app, so its stable locators are
 *   Android resource-ids, not RN accessibility labels like "~open menu".
 *   Resource-ids below were cross-checked against the v2.2.0 APK layout
 *   resources on 17 Dec 2026; still spot-check them in Appium Inspector
 *   on your emulator before submitting, and be able to explain each one.
 */
export const APP_PACKAGE = 'com.saucelabs.mydemoapp.android';

export default class BaseScreen {
  /** UiSelector for an Android resource-id in this app, e.g. id('loginBtn'). */
  protected id(name: string): string {
    return `android=new UiSelector().resourceId("${APP_PACKAGE}:id/${name}")`;
  }

  protected textSelector(text: string): string {
    return `android=new UiSelector().text("${text}")`;
  }

  protected async waitForDisplayed(selector: string, timeout = 10_000) {
    const el = await $(selector);
    await el.waitForDisplayed({ timeout });
    return el;
  }

  protected async tap(selector: string) {
    const el = await this.waitForDisplayed(selector);
    await el.click();
  }

  protected async type(selector: string, text: string) {
    const el = await this.waitForDisplayed(selector);
    await el.click();
    await el.clearValue();
    if (text.length > 0) await el.setValue(text);
    if (await browser.isKeyboardShown().catch(() => false)) {
      await browser.hideKeyboard().catch(() => undefined);
    }
  }

  /** Scroll a scrollable container until the element with this id is visible. */
  protected async scrollToId(name: string) {
    const selector = `android=new UiScrollable(new UiSelector().scrollable(true))` +
      `.scrollIntoView(new UiSelector().resourceId("${APP_PACKAGE}:id/${name}"))`;
    const el = await $(selector);
    await el.waitForDisplayed({ timeout: 10_000 });
    return el;
  }

  protected async textOf(selector: string): Promise<string> {
    const el = await this.waitForDisplayed(selector);
    return (await el.getText()).trim();
  }

  async expectTextVisible(text: string) {
    const el = await $(`android=new UiSelector().textContains("${text}")`);
    await el.waitForDisplayed({ timeout: 10_000 });
  }

  async isDisplayed(selector: string): Promise<boolean> {
    return $(selector).isDisplayed().catch(() => false);
  }
}
