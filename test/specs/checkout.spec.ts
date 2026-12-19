import ProductsScreen from '../../src/screens/ProductsScreen.js';
import ProductDetailScreen from '../../src/screens/ProductDetailScreen.js';
import CartScreen from '../../src/screens/CartScreen.js';
import CheckoutScreen from '../../src/screens/CheckoutScreen.js';
import LoginScreen from '../../src/screens/LoginScreen.js';
import { step } from '../../src/utils/step.js';
import { users } from '../../src/config/users.js';

describe('Checkout', () => {
  it('TC5: blocks checkout and flags every required address field', async () => {
    await step('TC5 add product and proceed to checkout', async () => {
      await ProductsScreen.openFirstProduct();
      await ProductDetailScreen.addToCart();
      await ProductsScreen.openCart();
      await CartScreen.proceedToCheckout();
    });
    await step('TC5 log in when prompted', async () => {
      const loginPrompted = await LoginScreen.isLoginPromptDisplayed();
      if (loginPrompted) {
        await LoginScreen.login(users.valid.username, users.valid.password);
      }
      await CheckoutScreen.expectAddressFormLoaded();
    });
    await step('TC5 submit empty address and verify field errors', async () => {
      await CheckoutScreen.tapToPayment();
      await CheckoutScreen.expectRequiredFieldErrors();
    });
  });
});
