import { defineConfig } from '@playwright/test';

const PORT = '4317';
const ORIGIN = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: 'test/browser',
  testMatch: '*.check.ts',
  fullyParallel: true,
  workers: 8,
  reporter: 'dot',
  use: {
    baseURL: ORIGIN,
    viewport: { width: 1440, height: 900 },
    timezoneId: 'UTC',
    launchOptions: { executablePath: '/usr/bin/chromium-browser' },
  },
  webServer: {
    command: 'node build',
    url: `${ORIGIN}/healthz`,
    reuseExistingServer: false,
    env: {
      HOST: '127.0.0.1',
      PORT,
      ORIGIN,
      PUBLIC_TRAKT_CLIENT_ID: 'browser-checks',
      // Every image is answered in the browser, so this address is never read.
      IMAGE_ORIGIN: 'http://127.0.0.1:9',
    },
  },
});
