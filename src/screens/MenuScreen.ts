import BaseScreen from './BaseScreen.js';

class MenuScreen extends BaseScreen {
  // Header hamburger icon (content-description "View menu").
  private readonly menuButton = this.id('menuIV');
  // Drawer items are text rows ("Log In" / "Log Out").
  private readonly logInItem = this.textSelector('Log In');
  private readonly logOutItem = this.textSelector('Log Out');

  async open() { await this.tap(this.menuButton); }

  async goToLogin() {
    await this.open();
    await this.tap(this.logInItem);
  }

  async isLoggedIn(): Promise<boolean> {
    await this.open();
    return this.isDisplayed(this.logOutItem);
  }
}
export default new MenuScreen();
