# Senior QA Mobile Take-Home — Sauce Labs My Demo App (Android)

Part A (requirements, test cases, bugs for Login & Checkout) lives in
[`docs/part-a-requirements-test-cases-bugs.md`](docs/part-a-requirements-test-cases-bugs.md).
Part B automates TC1–TC5 plus bonus B1–B2 with **Appium + WebdriverIO + TypeScript**.

## Why this stack

The app under test is a native Android APK, so browser automation (e.g.
Playwright, which does mobile-web emulation) cannot drive it; the brief
specifies Appium. WebdriverIO was chosen for its async/await TypeScript API,
built-in Appium service (it starts/stops the server), and reporter ecosystem —
less boilerplate than a Java/TestNG setup for the same coverage, so more of
the timebox goes into test design rather than build plumbing.

## Prerequisites

- Node.js 22+, JDK 17 (`JAVA_HOME` set)
- Android Studio with SDK Platform (API 34/35), platform-tools and an emulator
  (`ANDROID_HOME` set, `platform-tools` on `Path`)
- Appium + UiAutomator2 driver:
  ```powershell
  npm install -g appium
  appium driver install uiautomator2
  appium driver doctor uiautomator2
  ```
- The assignment APK placed at `apps/Test_App.apk` (or set `APP_PATH` in `.env`)

## Setup and run

```powershell
npm install
copy .env.example .env   # then fill in device name and test users
npm test                 # all specs
npm run test:login       # TC1–TC3 only
npm run test:cart        # TC4 only
npm run test:checkout    # TC5 only
npm run test:bonus       # B1 full checkout + B2 price sort
npm run test:bugs        # bug-reproduction tests (expected to fail, see below)
npm run typecheck
```

Boot the emulator first (Android Studio → Device Manager), or set `AVD_NAME`
in `.env` and let Appium start it. Reports: spec output in the terminal,
Allure results in `allure-results/`; a self-contained HTML report (`test-report.html`) is generated automatically at the end of each run with test description, steps, status, execution logs and screenshots embedded — just open it in a browser, no server needed.

## Architecture

```
src/config/    capabilities + test users, both env-driven (no secrets in code)
src/screens/   one screen object per app screen; locators live only here
test/specs/    login (TC1–TC3), cart (TC4), checkout (TC5), bonus (B1–B2)
docs/          Part A deliverable + screenshots
```

- **Locator strategy:** Android resource-id first (this is the native
  v2.2.0 build, `com.saucelabs.mydemoapp.android`, not the React Native
  demo app), UiSelector text for drawer items and exact error-message
  assertions, XPath only as a last resort.
- **Wait strategy:** explicit `waitForDisplayed` everywhere; no sleeps.
- **Test independence:** `fullReset` gives each spec file a clean install,
  and a `beforeTest` hook clears app data (`mobile: clearApp`) and relaunches
  before every test, so no test inherits a previous test's login or cart.
  Slower, but deterministic — the right trade for a take-home that must pass
  on a reviewer's machine.
- **Dynamic assertions:** TC4 captures the product name/price from the
  catalog (the detail screen has no name element), checks the detail price
  matches, and asserts the cart matches, instead of hard-coding a product.

## Coverage

| Case | What it proves | Spec |
|---|---|---|
| TC1 | Valid login lands on Products | `login.spec.ts` |
| TC2 | Empty username → "Username is required", stays on Login | `login.spec.ts` |
| TC3 | Locked user → "Sorry this user has been locked out." | `login.spec.ts` |
| TC4 | Add to cart → badge = 1, cart name/price match detail | `cart.spec.ts` |
| TC5 | Empty address → every required-field error, no advance | `checkout.spec.ts` |
| B1 | Full checkout: address → payment → review → Checkout Complete | `bonus.spec.ts` |
| B2 | Sort by price ascending → visible prices in order | `bonus.spec.ts` |

## Assumptions and limitations

- Android only, single emulator/device, English locale.
- Test users are supplied via `.env` from the assignment documentation.
- Locators were verified against the provided APK build in Appium Inspector.

## Known-bug tests

Defects found during exploration are documented in Part A and reproduced by
`test/specs/bugs.spec.ts` (BUG-01 wrong password accepted, BUG-02 title/price
not tappable, BUG-04 Remove Item unresponsive, BUG-05 truncated error
messages). These assert the correct behaviour, so they **fail against
v2.2.0 by design** — each failure in the Allure report carries severity,
description, step screenshots and execution logs. They are excluded from the
default suite/CI and run separately with `npm run test:bugs`. When a defect
is fixed, its test passes and moves into the main suite as a regression test.

Every test is structured into named steps (Playwright-style `step()`), each
with a screenshot, and timestamped execution logs are attached to the report.


