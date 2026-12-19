import { expect } from '@wdio/globals';
import ProductsScreen from '../../src/screens/ProductsScreen.js';
import ProductDetailScreen from '../../src/screens/ProductDetailScreen.js';
import CartScreen from '../../src/screens/CartScreen.js';
import { step } from '../../src/utils/step.js';

describe('Cart', () => {
  it('TC4: adds a product to cart; badge and cart match name and price', async () => {
    const product = await step('TC4 open first product', async () => {
      const captured = await ProductsScreen.openFirstProduct();
      await ProductDetailScreen.expectPriceMatches(captured);
      return captured;
    });
    await step('TC4 add to cart and verify badge', async () => {
      await ProductDetailScreen.addToCart();
      expect(await ProductsScreen.cartBadgeCount()).toBe(1);
    });
    await step('TC4 verify cart contents', async () => {
      await ProductsScreen.openCart();
      await CartScreen.expectProduct(product);
    });
  });
});
