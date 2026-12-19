import { expect, $ } from '@wdio/globals';
import allureReporter from '@wdio/allure-reporter';
import LoginScreen from '../../src/screens/LoginScreen.js';
import ProductsScreen from '../../src/screens/ProductsScreen.js';
import ProductDetailScreen from '../../src/screens/ProductDetailScreen.js';
import CartScreen from '../../src/screens/CartScreen.js';
import CheckoutScreen from '../../src/screens/CheckoutScreen.js';
import { step } from '../../src/utils/step.js';
import { users } from '../../src/config/users.js';

/**
 * Bug-reproduction tests for the defects in Part A
 * (docs/part-a-requirements-test-cases-bugs.md).
 *
 * These assert the CORRECT behaviour, so they are EXPECTED TO FAIL against
 * app v2.2.0 — each failure is the bug reproducing, with step screenshots and
 * logs in the Allure report. They are excluded from the default suite and run
 * via `npm run test:bugs`, so CI/main runs stay green while the defects are
 * tracked. When a bug is fixed, its test turns green and can move into the
 * main suite as a regression test.
 */
function bugMeta(severity: string, description: string, issue: string) {
  allureReporter.addSeverity(severity as never);
  allureReporter.addDescription(description as never);
  allureReporter.addIssue(issue as never);
  allureReporter.addLabel('tag' as never, 'known-bug' as never);
}

describe('Known bugs (expected to fail on v2.2.0)', () => {
  it('BUG-01: wrong password must be rejected', async () => {
    bugMeta('major',
      'Steps: Menu → Log In → normal username + incorrect password → Login. ' +
      'Expected: credential error, stays on Login. Actual (v2.2.0): login succeeds.',
      'BUG-01');
    await step('BUG-01 submit login with wrong password', async () => {
      await LoginScreen.open();
      await LoginScreen.login(users.valid.username, 'definitely-wrong-password');
    });
    await step('BUG-01 verify still on Login screen', async () => {
      await LoginScreen.expectStillOnLoginScreen();
    });
  });

  it('BUG-02: tapping product title must open detail screen', async () => {
    bugMeta('minor',
      'Steps: Products → tap product title (titleTV) / price (priceTV). ' +
      'Expected: detail screen opens. Actual (v2.2.0): nothing happens; only the image is tappable.',
      'BUG-02');
    await step('BUG-02 tap product title', async () => {
      await ProductsScreen.expectLoaded();
      const titles = await $$('android=new UiSelector().resourceId("com.saucelabs.mydemoapp.android:id/titleTV")');
      await titles[0].click();
    });
    await step('BUG-02 verify detail screen (Add To Cart visible)', async () => {
      await ProductDetailScreen.addToCart();
    });
  });

  it('BUG-04: Remove Item must remove the product from cart', async () => {
    bugMeta('major',
      'Steps: add product → open cart → tap Remove Item (removeBt). ' +
      'Expected: item removed, badge decrements. Actual (v2.2.0): nothing happens.',
      'BUG-04');
    await step('BUG-04 add product and open cart', async () => {
      await ProductsScreen.openFirstProduct();
      await ProductDetailScreen.addToCart();
      await ProductsScreen.openCart();
    });
    await step('BUG-04 tap Remove Item and verify cart empty', async () => {
      const remove = await $('android=new UiSelector().resourceId("com.saucelabs.mydemoapp.android:id/removeBt")');
      await remove.waitForDisplayed({ timeout: 10_000 });
      await remove.click();
      expect(await ProductsScreen.cartBadgeCount()).toBe(0);
    });
  });

  it('BUG-05: zip/country error messages must be complete sentences', async () => {
    bugMeta('minor',
      'Steps: checkout address step → leave required fields empty → To Payment. ' +
      'Expected: "Please provide your zip code." / "Please provide your country." ' +
      'Actual (v2.2.0): "Please provide your zip" / "Please provide your".',
      'BUG-05');
    await step('BUG-05 reach address step and submit empty form', async () => {
      await ProductsScreen.openFirstProduct();
      await ProductDetailScreen.addToCart();
      await ProductsScreen.openCart();
      await CartScreen.proceedToCheckout();
      const loginPrompted = await LoginScreen.isLoginPromptDisplayed();
      if (loginPrompted) {
        await LoginScreen.login(users.valid.username, users.valid.password);
      }
      await CheckoutScreen.expectAddressFormLoaded();
      await CheckoutScreen.tapToPayment();
    });
    await step('BUG-05 verify complete error messages', async () => {
      const zip = await $('android=new UiSelector().resourceId("com.saucelabs.mydemoapp.android:id/zipErrorTV")');
      const country = await $('android=new UiSelector().resourceId("com.saucelabs.mydemoapp.android:id/countryErrorTV")');
      expect((await zip.getText()).trim()).toBe('Please provide your zip code.');
      expect((await country.getText()).trim()).toBe('Please provide your country.');
    });
  });
});
