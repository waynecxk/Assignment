import BaseScreen from './BaseScreen.js';

class CheckoutScreen extends BaseScreen {
  private readonly fullNameField = this.id('fullNameET');
  private readonly toPaymentButton = this.id('paymentBtn');

  /**
   * TC5 required-field errors, asserted per field by resource-id.
   * Exact texts in the v2.2.0 build — note the zip/country messages are
   * literally truncated in the app ("Please provide your zip" /
   * "Please provide your"), which is itself a Part A bug candidate if you
   * reproduce it on screen. Asserting the error element per field is
   * stronger than searching for one generic message.
   */
  private readonly requiredFieldErrors: Array<[string, string]> = [
    ['fullNameErrorTV', 'Please provide your full name.'],
    ['address1ErrorTV', 'Please provide your address.'],
    ['cityErrorTV', 'Please provide your city.'],
    ['zipErrorTV', 'Please provide your zip'],
    ['countryErrorTV', 'Please provide your'],
  ];

  async expectAddressFormLoaded() {
    await this.waitForDisplayed(this.fullNameField);
  }

  async tapToPayment() {
    await this.scrollToId('paymentBtn').catch(() => undefined);
    await this.tap(this.toPaymentButton);
  }

  /** B1: fill the required shipping fields (address line 2 / state optional). */
  async fillShippingAddress() {
    await this.type(this.fullNameField, 'Wayne Chua');
    await this.type(this.id('address1ET'), 'Mandorley 112');
    await this.type(this.id('cityET'), 'Truro');
    await this.scrollToId('zipET');
    await this.type(this.id('zipET'), '89750');
    await this.type(this.id('countryET'), 'United Kingdom');
  }

  /** B1: payment screen — test card only, billing same as shipping (default). */
  async fillPaymentDetails() {
    await this.waitForDisplayed(this.id('cardNumberET'));
    await this.type(this.id('nameET'), 'Wayne Chua');
    await this.type(this.id('cardNumberET'), '4111 1111 1111 1111');
    await this.scrollToId('expirationDateET');
    await this.type(this.id('expirationDateET'), '12/30');
    await this.type(this.id('securityCodeET'), '123');
  }

  async tapReviewOrder() { await this.tapToPayment(); }

  async expectReviewOrderLoaded() {
    await this.expectTextVisible('Review your order');
  }

  async placeOrder() { await this.tapToPayment(); }

  async expectCheckoutComplete() {
    const text = await this.textOf(this.id('completeTV'));
    if (text !== 'Checkout Complete') {
      throw new Error(`Expected "Checkout Complete", got "${text}"`);
    }
  }

  async expectRequiredFieldErrors() {
    for (const [errorId, expected] of this.requiredFieldErrors) {
      const text = await this.textOf(this.id(errorId));
      if (text !== expected) {
        throw new Error(`${errorId}: expected "${expected}", got "${text}"`);
      }
    }
    await this.expectAddressFormLoaded();
  }
}
export default new CheckoutScreen();
