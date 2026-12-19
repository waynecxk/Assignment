import { androidCapabilities } from './src/config/capabilities.js';
import { generateHtmlReport } from './src/utils/htmlReport.js';

export const config: WebdriverIO.Config = {
  runner: 'local',
  specs: ['./test/specs/**/*.spec.ts'],
  // Bug-reproduction specs are expected to fail until the app is fixed;
  // they run separately via `npm run test:bugs` so the main suite stays green.
  exclude: process.env.INCLUDE_BUGS === '1' ? [] : ['./test/specs/bugs.spec.ts'],
  maxInstances: 1,
  capabilities: [androidCapabilities],
  logLevel: 'info',
  bail: 0,
  waitforTimeout: 10_000,
  connectionRetryTimeout: 120_000,
  connectionRetryCount: 3,
  // WebdriverIO starts/stops the Appium server for you.
  // Prerequisite: `npm install -g appium && appium driver install uiautomator2`
  // services: [['appium', { args: { address: '127.0.0.1', port: 4723 } }]],
  services: [['appium', { command: 'appium', args: { address: '127.0.0.1', port: 4723 } }]],
  framework: 'mocha',
  reporters: ['spec', ['allure', { outputDir: 'allure-results' }]],
  mochaOpts: { ui: 'bdd', timeout: 120_000 },
  beforeTest: async () => {
  await browser.execute('mobile: clearApp', {
    appId: 'com.saucelabs.mydemoapp.android',
  });
  await browser.activateApp('com.saucelabs.mydemoapp.android');
},
  // Generate a self-contained HTML report (screenshots/logs embedded) at the
  // end of every run — opens directly from disk, no server or Allure CLI.
  // Start each run clean so the report only contains this run's results.
  onPrepare: async () => {
    if (process.env.KEEP_RESULTS === '1') return;
    const { rm } = await import('node:fs/promises');
    await rm('allure-results', { recursive: true, force: true });
    await rm('screenshots', { recursive: true, force: true });
  },
  onComplete: async () => {
    try {
      const file = await generateHtmlReport();
      console.log(`
HTML report: ${file} (open it directly in a browser)`);
    } catch (e) {
      console.warn('HTML report generation failed; raw results are in allure-results/', e);
    }
  },
  afterTest: async (test, _context, { passed }) => {
    const { logger } = await import('./src/utils/logger.js');
    logger.info(`TEST ${passed ? 'PASS' : 'FAIL'}: ${test.title}`);
    logger.flushToReport(test.title);
    if (!passed) {
      await browser.takeScreenshot();
    }
  },
};
