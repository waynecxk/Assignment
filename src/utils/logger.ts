import allureReporter from '@wdio/allure-reporter';

/**
 * Minimal structured logger: timestamped lines to the console, buffered so
 * the full log can be attached to the Allure report at the end of each test.
 * No external dependency — the format is deliberately grep-friendly.
 */
const buffer: string[] = [];

function log(level: 'INFO' | 'WARN' | 'ERROR', message: string): void {
  const line = `${new Date().toISOString()} [${level}] ${message}`;
  buffer.push(line);
  console.log(line);
}

export const logger = {
  info: (message: string) => log('INFO', message),
  warn: (message: string) => log('WARN', message),
  error: (message: string) => log('ERROR', message),
  /** Attach buffered logs to the current Allure test and clear the buffer. */
  flushToReport(testName: string): void {
    if (buffer.length === 0) return;
    allureReporter.addAttachment(
      `${testName} — execution log`,
      Buffer.from(buffer.join('\n'), 'utf-8'),
      'text/plain',
    );
    buffer.length = 0;
  },
};
