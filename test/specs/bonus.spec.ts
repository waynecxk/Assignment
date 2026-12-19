import { expect } from '@wdio/globals';
import ProductsScreen from '../../src/screens/ProductsScreen.js';
import ProductDetailScreen from '../../src/screens/ProductDetailScreen.js';
import CartScreen from '../../src/screens/CartScreen.js';
import CheckoutScreen from '../../src/screens/CheckoutScreen.js';
import LoginScreen from '../../src/screens/LoginScreen.js';
import { step } from '../../src/utils/step.js';
import { users } from '../../src/config/users.js';

describe('Bonus', () => {
  it('B1: completes checkout end to end and lands on Checkout Complete', async () => {
    await step('B1 add product and proceed to checkout', async () => {
      await ProductsScreen.openFirstProduct();
      await ProductDetailScreen.addToCart();
      await ProductsScreen.openCart();
      await CartScreen.proceedToCheckout();
    });
    await step('B1 log in and fill shipping address', async () => {
      const loginPrompted = await LoginScreen.isLoginPromptDisplayed();
      if (loginPrompted) {
        await LoginScreen.login(users.valid.username, users.valid.password);
      }
      await CheckoutScreen.expectAddressFormLoaded();
      await CheckoutScreen.fillShippingAddress();
      await CheckoutScreen.tapToPayment();
    });
    await step('B1 fill payment details', async () => {
      await CheckoutScreen.fillPaymentDetails();
      await CheckoutScreen.tapReviewOrder();
    });
    await step('B1 place order and verify completion', async () => {
      await CheckoutScreen.expectReviewOrderLoaded();
      await CheckoutScreen.placeOrder();
      await CheckoutScreen.expectCheckoutComplete();
    });
  });

  it('B2: sorts products by price ascending', async () => {
    await step('B2 sort by price ascending', async () => {
      await ProductsScreen.sortByPriceAscending();
    });
    await step('B2 verify visible prices are ascending', async () => {
      const prices = await ProductsScreen.visiblePrices();
      expect(prices.length).toBeGreaterThan(1);
      const sorted = [...prices].sort((a, b) => a - b);
      expect(prices).toEqual(sorted);
    });
  });
});
