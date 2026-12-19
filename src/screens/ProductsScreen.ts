import { $$ } from '@wdio/globals';
import BaseScreen from './BaseScreen.js';

export interface CapturedProduct { name: string; price: string; }

class ProductsScreen extends BaseScreen {
  private readonly productList = this.id('productRV');
  private readonly productTitles = this.id('titleTV');
  private readonly productPrices = this.id('priceTV');
  private readonly cartBadge = this.id('cartTV');
  private readonly cartButton = this.id('cartRL');

  async expectLoaded() { await this.waitForDisplayed(this.productList); }

  /**
   * Capture the first product's name + price from the catalog, then open it.
   * Capturing dynamically (instead of hard-coding "Sauce Labs Backpack")
   * keeps TC4 valid if the catalog order/prices change.
   */
  async openFirstProduct(): Promise<CapturedProduct> {
    await this.expectLoaded();
    const titles = await $$(this.productTitles);
    const prices = await $$(this.productPrices);
    if ((await titles.length) === 0) throw new Error('No products listed');
    const product = {
      name: (await titles[0].getText()).trim(),
      price: (await prices[0].getText()).trim(),
    };
    // NOTE (BUG-02): title/price are not clickable in v2.2.0 — only the
    // product image opens the detail screen, so tap the image.
    const images = await $$(this.id('productIV'));
    await images[0].click();
    return product;
  }

  async cartBadgeCount(): Promise<number> {
    const text = await this.textOf(this.cartBadge).catch(() => '0');
    const count = Number.parseInt(text.replace(/\D/g, ''), 10);
    return Number.isNaN(count) ? 0 : count;
  }

  async openCart() { await this.tap(this.cartButton); }

  /** B2: open the sort dialog and choose Price - Ascending. */
  async sortByPriceAscending() {
    await this.tap(this.id('sortIV'));
    await this.tap(this.id('priceAscCL'));
    await this.expectLoaded();
  }

  /** Prices currently visible in the catalog, as numbers. */
  async visiblePrices(): Promise<number[]> {
    await this.expectLoaded();
    const prices = await $$(this.productPrices);
    const values: number[] = [];
    for (const el of prices) {
      const text = (await el.getText()).replace(/[^0-9.]/g, '');
      const value = Number.parseFloat(text);
      if (!Number.isNaN(value)) values.push(value);
    }
    return values;
  }
}
export default new ProductsScreen();
