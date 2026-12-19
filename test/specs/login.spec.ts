import LoginScreen from '../../src/screens/LoginScreen.js';
import ProductsScreen from '../../src/screens/ProductsScreen.js';
import { step } from '../../src/utils/step.js';
import { users } from '../../src/config/users.js';

describe('Login', () => {
  it('TC1: logs in with a valid user and lands on Products', async () => {
    await step('TC1 open login and sign in with valid user', async () => {
      await LoginScreen.open();
      await LoginScreen.login(users.valid.username, users.valid.password);
    });
    await step('TC1 verify Products screen', async () => {
      await ProductsScreen.expectLoaded();
    });
  });

  it('TC2: shows "Username is required" when username is empty', async () => {
    await step('TC2 submit login with empty username', async () => {
      await LoginScreen.open();
      await LoginScreen.login('', users.valid.password);
    });
    await step('TC2 verify username-required error', async () => {
      await LoginScreen.expectUsernameRequiredError();
      await LoginScreen.expectStillOnLoginScreen();
    });
  });

  it('TC3: shows the locked-out error for a locked user', async () => {
    await step('TC3 submit login as locked-out user', async () => {
      await LoginScreen.open();
      await LoginScreen.login(users.locked.username, users.locked.password);
    });
    await step('TC3 verify locked-out error', async () => {
      await LoginScreen.expectTextVisible('Sorry this user has been locked out.');
      await LoginScreen.expectStillOnLoginScreen();
    });
  });
});
