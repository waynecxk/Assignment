import BaseScreen from './BaseScreen.js';
import MenuScreen from './MenuScreen.js';

class LoginScreen extends BaseScreen {
  private readonly usernameField = this.id('nameET');
  private readonly passwordField = this.id('passwordET');
  private readonly loginButton = this.id('loginBtn');
  private readonly usernameError = this.id('nameErrorTV');

  async open() {
    await MenuScreen.goToLogin();
    await this.waitForDisplayed(this.loginButton);
  }

  async login(username: string, password: string) {
    await this.type(this.usernameField, username);
    await this.type(this.passwordField, password);
    await this.tap(this.loginButton);
  }

  async isLoginPromptDisplayed(): Promise<boolean> {
    // Give the checkout -> login redirect a moment to render.
    return this.waitForDisplayed(this.loginButton, 5_000)
      .then(() => true)
      .catch(() => false);
  }

  async expectUsernameRequiredError() {
    const text = await this.textOf(this.usernameError);
    if (text !== 'Username is required') {
      throw new Error(`Expected "Username is required", got "${text}"`);
    }
  }

  async expectStillOnLoginScreen() {
    await this.waitForDisplayed(this.loginButton);
  }
}
export default new LoginScreen();
