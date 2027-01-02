import { test as base, expect, type Locator, type Page, type Request } from '@playwright/test';
import { time } from '#lib/utils/timing/time.ts';
import { CALENDAR_NOW } from '#mocks/data/calendars/CALENDAR_NOW.ts';
import { mockTrakt } from './mockTrakt.ts';

const QUIET_WINDOW = time.seconds(0.5);

// The server reads only the expiry, so made-up tokens sign the browser in.
const toSession = () =>
  JSON.stringify({ access: 'mock', refresh: 'mock', expiresAt: Date.now() + time.days(30) });

function recordFaults(page: Page) {
  const faults: string[] = [];

  page.on('pageerror', (error) => faults.push(`uncaught: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') {
      faults.push(`console: ${message.text().slice(0, 300)} (${message.location().url})`);
    }
  });
  page.on('requestfailed', (request) => {
    const reason = request.failure()?.errorText;
    // The app cancels its own reads when the page changes.
    if (reason === 'net::ERR_ABORTED') return;
    faults.push(`request: ${request.method()} ${request.url()} ${reason}`);
  });

  return faults;
}

// Playwright's own `networkidle` can pass before the app sends its first read.
function watchRequests(page: Page) {
  const pending = new Set<Request>();
  let changedAt = Date.now();

  const onStart = (request: Request) => {
    pending.add(request);
    changedAt = Date.now();
  };
  const onEnd = (request: Request) => {
    pending.delete(request);
    changedAt = Date.now();
  };
  page.on('request', onStart);
  page.on('requestfinished', onEnd);
  page.on('requestfailed', onEnd);

  return () => pending.size === 0 && Date.now() - changedAt >= QUIET_WINDOW;
}

type AppFixtures = {
  // Waits for content only the page's data brings, then checks the page once all its reads are in.
  expectPage: (content: Locator) => Promise<void>;
};

// Opens signed in, on Trakt's mocked answers, and fails on any fault the browser reports.
export const appTest = base.extend<AppFixtures>({
  expectPage: [
    async ({ page, context, baseURL }, use) => {
      const faults = recordFaults(page);
      const isQuiet = watchRequests(page);
      await page.clock.setFixedTime(CALENDAR_NOW);
      await mockTrakt(context);
      await context.addCookies([
        { name: 'trakt-session', value: encodeURIComponent(toSession()), url: baseURL },
      ]);

      await use(async (content) => {
        await expect(content).toBeVisible();
        await expect
          .poll(isQuiet, { intervals: [50], message: 'requests still pending' })
          .toBe(true);

        // Most sections that could not load say so in an alert, and report nothing to the console.

        await expect(page.getByRole('main').getByRole('alert')).toHaveCount(0);
        const sidewaysScroll = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(sidewaysScroll, 'sideways scroll in px').toBeLessThanOrEqual(0);
      });

      expect(faults).toEqual([]);
    },
    { auto: true },
  ],
});
