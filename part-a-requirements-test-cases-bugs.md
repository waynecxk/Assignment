# Part A — Requirements, Test Cases & Bugs
## Sauce Labs My Demo App (Android v2.2.0): Login & Checkout

**Test environment:** Android emulator (Pixel 7 AVD, API 37), app version 2.2.0, test users supplied in the brief (normal user and locked-out user; credentials kept in test configuration, not in this document).
**Scope:** Login and Checkout (including cart entry into checkout). Out of scope: product catalogue/sorting except where it feeds checkout, payment provider internals (demo app), iOS.

---

## 1. Requirements / Acceptance Criteria

### 1.1 Login

**Purpose:** A registered user can authenticate to access account-bound actions (e.g. checkout); invalid or locked credentials are refused with clear feedback.

1. Login is reachable from the app menu ("Log In") when logged out, and the menu reflects login state (e.g. "Log Out" when logged in).
2. The login form has Username and Password fields and a Login button. Password input is masked.
3. **Valid credentials** (normal user) → user is logged in and taken to the Products screen; session persists across app backgrounding/restart until logout.
4. **Empty username** → tapping Login shows inline error **"Username is required"**; user stays on Login screen. Empty password likewise shows a password-required error.
5. **Locked-out user** with correct password → login refused with error **"Sorry this user has been locked out."**; user stays on Login screen and is not partially authenticated.
6. **Wrong password / unknown user** → generic credential error shown; error should not reveal whether the username exists (security good practice — note if the app differs).
7. Validation errors are visible, associated with the relevant field, and clear or update when the user corrects the input and retries.
8. Repeated failed attempts do not crash the app; any lockout/rate-limit behaviour is consistent and communicated.
9. Username input handling: leading/trailing spaces and case sensitivity behave consistently (document observed behaviour); email-format validation, if any, is clear.
10. Login form is usable with keyboard open (fields/button reachable), supports password-manager/autofill where applicable, and does not lose entered username on rotation/backgrounding.
11. After login during checkout, the user returns to the checkout flow (not dumped to Products with cart lost).
12. Logout returns the app to logged-out state; protected actions (checkout) require login again; cart contents behaviour on logout is defined and consistent.

### 1.2 Checkout

**Purpose:** A logged-in user with items in the cart can provide shipping address and payment details, review the order, and place it, with validation preventing incomplete/incorrect orders.

1. Checkout is reachable from the Cart via "Proceed To Checkout" when the cart has ≥1 item; empty-cart checkout is prevented or clearly messaged.
2. If logged out, proceeding to checkout prompts login first, then continues checkout with cart intact.
3. **Shipping address step** requires: Full Name, Address Line 1, City, Zip Code, Country. Address Line 2 and State/Region are optional.
4. **Missing required fields** → tapping "To Payment" shows red inline errors on each missing required field (Full Name, Address Line 1, City, Zip Code, Country) and the user stays on the address screen. Errors clear as fields are completed.
5. Field validation: Zip Code format/length, country selection/input, whitespace-only values treated as empty, overly long input handled without crash or layout breakage.
6. **Payment step** requires card details (number, expiry, security code, name — confirm fields); invalid/expired/incomplete card data is rejected with field-level errors; card number formatting/masking is sensible; test cards only in demo environment.
7. **Review step** shows items, quantities, prices, delivery/shipping cost if any, and total that matches cart contents; totals recalculate correctly if quantity changed earlier.
8. **Place Order** with valid data → "Checkout Complete" confirmation shown; cart is cleared; order cannot be double-submitted by double-tapping Place Order.
9. Back navigation from each checkout step preserves entered data where reasonable and does not lose the cart; cancelling checkout leaves cart intact.
10. Interruptions (app backgrounded, rotated, killed and relaunched mid-checkout) do not corrupt the cart or create duplicate orders; state recovery behaviour is documented.
11. Prices/totals display consistent currency formatting throughout cart → checkout → confirmation.
12. Checkout screens remain usable with keyboard open; required-field indicators (*) match actual validation.

**Assumptions / open questions for product:** exact error-message catalogue; session timeout rules; whether address/payment data should persist between orders; supported countries/ZIP formats; accessibility requirements (TalkBack labels, touch target size, contrast of error text).

---

## 2. Test Cases

Priority: P0 = must pass for release, P1 = important, P2 = edge/nice-to-have. Type: Pos/Neg/Edge.

### 2.1 Login

| ID | Priority | Type | Scenario | Steps | Expected result |
|---|---|---|---|---|---|
| L-01 | P0 | Pos | Valid login | Menu → Log In → enter normal user credentials → Login | Products screen shown; menu shows logged-in state |
| L-02 | P0 | Neg | Empty username | Leave username empty, enter password → Login | Error "Username is required"; stays on Login |
| L-03 | P0 | Neg | Empty password | Enter username, leave password empty → Login | Password-required error; stays on Login |
| L-04 | P0 | Neg | Both fields empty | Tap Login with both empty | Required-field errors shown; stays on Login |
| L-05 | P0 | Neg | Locked-out user | Enter locked-out credentials → Login | Error "Sorry this user has been locked out."; not logged in |
| L-06 | P0 | Neg | Wrong password | Normal username + incorrect password → Login | Credential error; stays on Login; no session created |
| L-07 | P1 | Neg | Unknown user | Non-existent username + any password → Login | Generic credential error (does not reveal user existence) |
| L-08 | P1 | Edge | Whitespace-only username | Enter spaces as username + password → Login | Treated as empty/invalid; clear error |
| L-09 | P1 | Edge | Leading/trailing spaces | Valid username with surrounding spaces → Login | Consistent behaviour (trimmed + success, or clear error) — document actual |
| L-10 | P1 | Edge | Case sensitivity | Valid username in different case → Login | Document actual; ideally case-insensitive for email |
| L-11 | P2 | Edge | Very long input | Paste 500+ chars into username/password | No crash/layout break; validation or truncation handled gracefully |
| L-12 | P1 | Edge | Double-tap Login | Valid credentials, tap Login twice quickly | Single login; no duplicate navigation/crash |
| L-13 | P1 | Pos | Password masking | Type password | Characters masked; show/hide toggle if present works |
| L-14 | P1 | Pos | Session persistence | Log in → background app → reopen; force-stop → relaunch | Session state consistent with requirements; document actual |
| L-15 | P1 | Pos | Logout then checkout | Log in → log out → add item → checkout | Prompted to log in; cart behaviour as specified |
| L-16 | P2 | Edge | Rotation/keyboard | Rotate device and open keyboard on Login | Entered username retained; Login button reachable |
| L-17 | P1 | Neg | Repeated failures | Fail login 5+ times, then valid login | No crash; any lockout communicated; valid login still possible unless locked by design |

### 2.2 Checkout (includes cart entry)

| ID | Priority | Type | Scenario | Steps | Expected result |
|---|---|---|---|---|---|
| C-01 | P0 | Pos | Full checkout happy path | Add item → Cart → Checkout → login → valid address → valid payment → Place Order | Checkout Complete shown; cart cleared |
| C-02 | P0 | Neg | Missing all required address fields | Reach address step → leave required fields empty → To Payment | Red errors on Full Name, Address Line 1, City, Zip Code, Country; stays on address screen |
| C-03 | P0 | Neg | Missing one required field (repeat per field) | Fill all but one required field → To Payment | Error only on the missing field; stays on address screen |
| C-04 | P1 | Pos | Optional fields empty | Fill required only, leave Address Line 2/State empty → To Payment | Proceeds to payment |
| C-05 | P1 | Edge | Whitespace-only required field | Enter spaces in Full Name, fill rest → To Payment | Treated as empty; error on Full Name |
| C-06 | P1 | Neg | Invalid ZIP | Enter alphabetic/too-short ZIP → To Payment | ZIP validation error (or document if accepted — potential bug) |
| C-07 | P0 | Neg | Invalid payment details | Valid address → invalid/expired card → continue | Field-level payment errors; order not placed |
| C-08 | P0 | Pos | Totals accuracy | Add 2 items / change quantity → checkout review | Item prices, quantities and total match cart; currency format consistent |
| C-09 | P0 | Neg | Empty cart checkout | Empty cart → attempt checkout | Checkout blocked or clear empty-cart message |
| C-10 | P1 | Pos | Login during checkout | Logged out, item in cart → Checkout → login | Returns to checkout; cart intact |
| C-11 | P1 | Edge | Back navigation | From payment, go back to address; from address, back to cart | Entered data/cart preserved; no duplicate order |
| C-12 | P1 | Edge | Double-tap Place Order | Valid flow, double-tap Place Order | Single order/confirmation; no duplicate |
| C-13 | P1 | Edge | Interrupt mid-checkout | Background/rotate/kill app on address step → return | Cart intact; entered data retained or gracefully reset; no crash |
| C-14 | P2 | Edge | Very long address input | Paste 500+ chars into address fields | No crash/layout break; graceful handling |
| C-15 | P1 | Pos | Quantity/removal reflected | Change quantity or remove item in cart → checkout | Review totals update accordingly |
| C-16 | P2 | Edge | Keyboard usability | Open keyboard on address/payment steps | All fields and CTA reachable by scrolling |

**Automation mapping:** TC1 = L-01, TC2 = L-02, TC3 = L-05, TC4 = cart add/badge (supports C-08), TC5 = C-02. Bonus B1 = C-01, B2 = sort by price (catalogue).

**Risks & what I'd test next with more time:** real-device matrix (different Android versions/screen sizes), TalkBack accessibility, offline/airplane-mode behaviour, payment edge cases (declined card), localisation of error messages, performance with large carts, security (credential storage, screenshot masking on payment screen).

---

## 3. Bugs

### BUG-01: Wrong password is accepted — any non-empty password logs in
- **Severity/Priority:** Major / P1 (authentication bypass in a shopping app)
- **Environment:** App 2.2.0, Pixel 7 emulator (API 37), logged out
- **Steps to reproduce:** 1. Menu → Log In. 2. Enter the normal user's username. 3. Enter an incorrect password (any non-empty value). 4. Tap Login.
- **Expected result:** Login refused with a credential error; user stays on Login screen (test case L-06).
- **Actual result:** Login succeeds and the Products screen is shown, exactly as with the correct password.
- **Frequency:** Always
- **Screenshot:** `docs/screenshots/bug-01-wrong-password-login.png`
- **Notes:** Only empty username/password and the locked-out user are validated. Related: L-06, L-07.

### BUG-02: Product title and price in catalog are not tappable
- **Severity/Priority:** Minor / P2 (usability; workaround exists)
- **Environment:** App 2.2.0, Pixel 7 emulator (API 37), Products catalog
- **Steps to reproduce:** 1. On Products, tap a product's title text (`titleTV`). 2. Tap its price text (`priceTV`).
- **Expected result:** Tapping anywhere on the product card (image, title or price) opens the product detail screen.
- **Actual result:** Nothing happens for title/price taps; only tapping the product image opens the detail screen. (Star rating tap does work.)
- **Frequency:** Always
- **Screenshot:** `docs/screenshots/bug-02-title-not-tappable.png`
- **Notes:** Also affects automation: TC4 must tap the image, not the title.

### BUG-03: Selecting a different colour does not change the product image
- **Severity/Priority:** Minor / P2
- **Environment:** App 2.2.0, Pixel 7 emulator (API 37), product detail screen
- **Steps to reproduce:** 1. Open any product with colour options. 2. Tap a different colour swatch.
- **Expected result:** Product image updates to show the selected colour (or at minimum the selected colour is clearly indicated).
- **Actual result:** Product image does not change, so the user cannot visually confirm which colour will be added to cart.
- **Frequency:** Always
- **Screenshot:** `docs/screenshots/bug-03-colour-image.png`
- **Notes:** Verify whether the cart line item shows the chosen colour; if it does, severity stays Minor.

### BUG-04: "Remove Item" in cart is unresponsive
- **Severity/Priority:** Major / P1 (user cannot remove items before checkout)
- **Environment:** App 2.2.0, Pixel 7 emulator (API 37), cart with 1 item
- **Steps to reproduce:** 1. Add any product to cart. 2. Open cart. 3. Tap "Remove Item" (`removeBt`).
- **Expected result:** Item is removed, cart badge decrements, empty-cart message shows if it was the only item.
- **Actual result:** Nothing happens; item remains in cart.
- **Frequency:** Always
- **Screenshot:** `docs/screenshots/bug-04-remove-item.png`
- **Notes:** Related test case C-15.

### BUG-05: Zip Code and Country required-field error messages are truncated
- **Severity/Priority:** Minor / P2 (cosmetic, but the Country message is meaningless)
- **Environment:** App 2.2.0, Pixel 7 emulator (API 37), logged in, checkout address step
- **Steps to reproduce:** 1. Add any product to cart. 2. Cart → Proceed To Checkout → log in. 3. Leave all required address fields empty. 4. Tap "To Payment".
- **Expected result:** Each required field shows a complete message, e.g. "Please provide your zip code." and "Please provide your country.", consistent with Full Name / Address / City messages.
- **Actual result:** Zip Code error reads "Please provide your zip" (no period) and Country error reads only "Please provide your" — the field name is missing.
- **Frequency:** Always (also asserted exactly as-is in automated TC5)
- **Screenshot:** `docs/screenshots/bug-05-truncated-errors.png`
- **Notes:** Related test case C-02 / TC5. Validation itself works (checkout is blocked); only the message text is wrong.

### Bug template (for any further bugs found)
**BUG-01: [Short, specific title]**
- **Severity/Priority:** e.g. Major / P1
- **Environment:** App 2.2.0, Pixel emulator API 34, logged in/out state
- **Steps to reproduce:** 1. … 2. … 3. …
- **Expected result:** …
- **Actual result:** …
- **Frequency:** Always / intermittent (x/y attempts)
- **Screenshot/video:** `docs/screenshots/bug-01.png`
- **Notes:** possible cause, related test case ID

### Exploration checklist (places bugs often hide in demo apps)
- Error messages: exact wording, field association, clearing after correction, colour contrast
- Validation gaps: whitespace-only, invalid ZIP/email/card accepted
- State: cart badge count after add/remove/logout/login; totals after quantity change
- Navigation: back button from each step, menu state after login/logout
- Interruptions: rotation, backgrounding, kill/relaunch mid-flow
- Double-taps: Login, Add To Cart, Place Order
- Long input / special characters / emoji in name and address fields
- Keyboard covering CTA buttons on small screens
