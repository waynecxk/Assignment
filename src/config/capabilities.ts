import 'dotenv/config';
import { resolve } from 'node:path';

/**
 * Android capabilities. Device name / AVD / APK path are env-driven so the
 * same repo runs on another machine without code changes.
 * fullReset gives every spec file a clean app state (test independence);
 * explain this trade-off (slower, but no order dependence) in the README.
 */
export const androidCapabilities = {
  platformName: 'Android',
  'appium:automationName': 'UiAutomator2',
  'appium:deviceName': process.env.DEVICE_NAME ?? 'Pixel_7_API_34',
  'appium:avd': process.env.AVD_NAME ?? process.env.DEVICE_NAME ?? 'Pixel_7_API_34',
  'appium:app': resolve(process.env.APP_PATH ?? './apps/Test_App.apk'),
  'appium:appPackage': 'com.saucelabs.mydemoapp.android',
  'appium:appActivity': 'com.saucelabs.mydemoapp.android.view.activities.SplashActivity',
  'appium:appWaitActivity': '*',
  'appium:autoGrantPermissions': true,
  'appium:fullReset': true,
  'appium:newCommandTimeout': 240,
};
