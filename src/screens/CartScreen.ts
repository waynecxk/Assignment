import BaseScreen from './BaseScreen.js';
import type { CapturedProduct } from './ProductsScreen.js';

class CartScreen extends BaseScreen {
  private readonly itemTitle = this.id('titleTV');
  private readonly itemPrice = this.id('priceTV');
  // In the cart layout this button's text is "Proceed To Checkout".
  private readonly proceedToCheckoutButton = this.id('cartBt');

  async expectProduct(product: CapturedProduct) {
    const name = await this.textOf(this.itemTitle);
    const price = await this.textOf(this.itemPrice);
    if (name !== product.name) throw new Error(`Cart name "${name}" != "${product.name}"`);
    if (price !== product.price) throw new Error(`Cart price ${price} != ${product.price}`);
  }

  async proceedToCheckout() {
    await this.scrollToId('cartBt').catch(() => undefined);
    await this.tap(this.proceedToCheckoutButton);
  }
}
export default new CartScreen();
