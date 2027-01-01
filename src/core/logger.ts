import { test } from '@playwright/test';

type Level = 'info' | 'warn' | 'error';

/**
 * Collects log lines per test and attaches them to the report only when the test fails,
 * so passing runs stay quiet and failing runs explain themselves.
 */
export class TestLogger {
  private readonly lines: string[] = [];

  log(level: Level, message: string, data?: unknown): void {
    const time = new Date().toISOString().slice(11, 23);
    const suffix = data === undefined ? '' : ` ${JSON.stringify(data)}`;
    this.lines.push(`${time} ${level.toUpperCase().padEnd(5)} ${message}${suffix}`);
  }

  info(message: string, data?: unknown): void {
    this.log('info', message, data);
  }

  warn(message: string, data?: unknown): void {
    this.log('warn', message, data);
  }

  async attachIfFailed(): Promise<void> {
    const info = test.info();
    if (info.status !== info.expectedStatus && this.lines.length) {
      await info.attach('test-log.txt', { body: this.lines.join('\n'), contentType: 'text/plain' });
    }
  }
}
