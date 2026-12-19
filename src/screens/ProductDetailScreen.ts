import BaseScreen from './BaseScreen.js';
import type { CapturedProduct } from './ProductsScreen.js';

class ProductDetailScreen extends BaseScreen {
  private readonly price = this.id('priceTV');
  private readonly addToCartButton = this.id('cartBt');

  async expectPriceMatches(product: CapturedProduct) {
    const shown = await this.textOf(this.price);
    if (shown !== product.price) {
      throw new Error(`Detail price ${shown} != catalog price ${product.price}`);
    }
  }

  async addToCart() {
    // Button sits below the fold on taller/narrower screens — scroll first.
    await this.scrollToId('cartBt');
    await this.tap(this.addToCartButton);
  }
}
export default new ProductDetailScreen();
