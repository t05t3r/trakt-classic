import { time } from '$lib/utils/timing/time.ts';
import { fixNow } from '$test/beds/date/fixNow.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { importWithBrowser } from '$test/beds/environment/importWithBrowser.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { safeLocalStorage } from '$lib/utils/storage/safeLocalStorage.ts';
import { firstValueFrom } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearRequestLog, recordRequest, requestStats } from './requestLog.ts';

const NOW = new Date('2026-01-01T14:32:30Z');
const WINDOW_MINUTES = [
  '14:23',
  '14:24',
  '14:25',
  '14:26',
  '14:27',
  '14:28',
  '14:29',
  '14:30',
  '14:31',
  '14:32',
];

const KEY_PREFIX = 'trakt-requests:';
const FLUSH_DELAY = time.seconds(2);

const current = () => firstValueFrom(requestStats);

const storedKeys = () =>
  Array.from(
    { length: safeLocalStorage.length },
    (_, index) => safeLocalStorage.key(index) ?? '',
  ).filter((key) => key.startsWith(KEY_PREFIX));

// A fresh copy of the module keeps a log of its own, as another tab does.
const openOtherTab = () =>
  importWithBrowser({ browser: true, load: () => import('./requestLog.ts') });

const announce = (key: string | null) =>
  globalThis.dispatchEvent(new StorageEvent('storage', { key }));

const quietMinute = (hhmm: string) => ({
  start: Date.parse(`2026-01-01T${hhmm}:00Z`),
  reads: 0,
  writes: 0,
  limited: 0,
});

describe('store: requestLog', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('should count a GET as a read and any other method as a write', async () => {
    recordRequest({ status: 200 });
    recordRequest({ method: 'GET', status: 200 });
    recordRequest({ method: 'POST', status: 201 });
    recordRequest({ method: 'DELETE', status: 204 });

    expect(await current()).toMatchObject({ reads: 2, writes: 2, limited: 0 });
  });

  it('should count a 429 as rate limited and as a read or a write', async () => {
    recordRequest({ method: 'GET', status: 429 });
    recordRequest({ method: 'POST', status: 429 });

    expect(await current()).toMatchObject({ reads: 1, writes: 1, limited: 2 });
  });

  it('should count a rejected fetch by its method and not as rate limited', async () => {
    recordRequest({});
    recordRequest({ method: 'POST' });

    expect(await current()).toMatchObject({ reads: 1, writes: 1, limited: 0 });
  });

  it('should split the current minute and the nine before it, oldest first, and total them', async () => {
    const standAt = fixNow(NOW);
    standAt(-time.seconds(9 * 60 + 31));
    recordRequest({ method: 'GET', status: 200 });
    standAt(-time.seconds(9 * 60 + 30));
    recordRequest({ method: 'GET', status: 200 });
    standAt(-time.seconds(5 * 60 + 20));
    recordRequest({ method: 'POST', status: 429 });
    standAt(-time.seconds(30));
    recordRequest({ method: 'GET', status: 200 });
    standAt(time.seconds(29));
    recordRequest({ method: 'GET', status: 200 });

    expect(await current()).toEqual({
      reads: 3,
      writes: 1,
      limited: 1,
      minutes: [
        { ...quietMinute('14:23'), reads: 1 },
        ...WINDOW_MINUTES.slice(1, 4).map(quietMinute),
        { ...quietMinute('14:27'), writes: 1, limited: 1 },
        ...WINDOW_MINUTES.slice(5, 9).map(quietMinute),
        { ...quietMinute('14:32'), reads: 2 },
      ],
    });
  });

  it('should emit at once on subscribe and again on each record', () => {
    const seen = collectStates(requestStats);
    const before = seen.length;

    recordRequest({ method: 'GET', status: 200 });

    expect(before).toBe(1);
    expect(seen).toHaveLength(2);
    expect(seen.at(-1)).toMatchObject({ reads: 1 });
  });

  describe('over time', () => {
    it('should emit again as each minute passes, dropping what aged out of the window', () => {
      vi.useFakeTimers({ now: NOW });
      recordRequest({ method: 'GET', status: 200 });
      vi.advanceTimersByTime(FLUSH_DELAY);
      const seen = collectStates(requestStats);

      vi.advanceTimersByTime(time.seconds(28) - 1);
      const beforeTheMinute = seen.length;
      vi.advanceTimersByTime(1);
      const atTheMinute = seen.length;
      vi.advanceTimersByTime(time.minutes(9));

      expect(beforeTheMinute).toBe(1);
      expect(atTheMinute).toBe(2);
      expect(seen.at(1)?.minutes.at(-1)?.start)
        .toBe(Date.parse('2026-01-01T14:33:00Z'));
      expect(seen.at(1)).toMatchObject({ reads: 1 });
      expect(seen).toHaveLength(11);
      expect(seen.at(-1)).toMatchObject({ reads: 0 });
    });

    it('should bring the next minute in on its boundary after a tick that landed late', () => {
      vi.useFakeTimers({ now: NOW });
      const seen = collectStates(requestStats);

      // The clock jumps 20 s ahead, as after a sleep, so the 14:33 tick lands at 14:33:20.
      vi.setSystemTime(Date.parse('2026-01-01T14:32:50Z'));
      vi.advanceTimersByTime(time.seconds(30));
      const lateTick = seen.length;
      vi.advanceTimersByTime(time.seconds(40));

      expect(lateTick).toBe(2);
      expect(Date.now()).toBe(Date.parse('2026-01-01T14:34:00Z'));
      expect(seen).toHaveLength(3);
      expect(seen.at(-1)?.minutes.at(-1)?.start)
        .toBe(Date.parse('2026-01-01T14:34:00Z'));
    });

    it("should save this tab's records 2 s after its first unsaved one, not before", async () => {
      vi.useFakeTimers({ now: NOW });
      const otherTab = await openOtherTab();

      recordRequest({ method: 'GET', status: 200 });
      vi.advanceTimersByTime(FLUSH_DELAY - 1);
      const beforeTheFlush = await firstValueFrom(otherTab.requestStats);
      recordRequest({ method: 'POST', status: 201 });
      vi.advanceTimersByTime(1);

      expect(beforeTheFlush).toMatchObject({ reads: 0, writes: 0 });
      expect(await firstValueFrom(otherTab.requestStats))
        .toMatchObject({ reads: 1, writes: 1 });
    });

    it("should save this tab's records when the page is hidden for good", async () => {
      vi.useFakeTimers({ now: NOW });
      const otherTab = await openOtherTab();

      recordRequest({ method: 'GET', status: 200 });
      globalThis.dispatchEvent(new Event('pagehide'));

      expect(await firstValueFrom(otherTab.requestStats))
        .toMatchObject({ reads: 1 });
    });

    it("should keep this tab's saved records when it saves again", async () => {
      vi.useFakeTimers({ now: NOW });
      const otherTab = await openOtherTab();

      recordRequest({ method: 'GET', status: 200 });
      vi.advanceTimersByTime(FLUSH_DELAY);
      recordRequest({ method: 'POST', status: 201 });
      vi.advanceTimersByTime(FLUSH_DELAY);

      expect(await firstValueFrom(otherTab.requestStats))
        .toMatchObject({ reads: 1, writes: 1 });
      expect(await current()).toMatchObject({ reads: 1, writes: 1 });
    });

    it('should emit again when another tab saves its records', async () => {
      vi.useFakeTimers({ now: NOW });
      const otherTab = await openOtherTab();
      const seen = collectStates(requestStats);

      otherTab.recordRequest({ method: 'POST', status: 201 });
      vi.advanceTimersByTime(FLUSH_DELAY);
      announce(storedKeys().at(0) ?? null);

      expect(seen).toHaveLength(2);
      expect(seen.at(-1)).toMatchObject({ writes: 1 });
    });

    it("should remove another tab's key once its newest record is older than twice the window", async () => {
      vi.useFakeTimers({ now: NOW });
      const otherTab = await openOtherTab();
      otherTab.recordRequest({ method: 'GET', status: 200 });
      vi.advanceTimersByTime(FLUSH_DELAY);
      const staleKey = storedKeys().at(0);

      vi.advanceTimersByTime(time.minutes(20));
      recordRequest({ method: 'GET', status: 200 });
      vi.advanceTimersByTime(FLUSH_DELAY);

      expect(staleKey).toBeDefined();
      expect(storedKeys()).toHaveLength(1);
      expect(storedKeys()).not.toContain(staleKey);
    });

    it("should keep another tab's key whose newest record has only left the window, and not count it", async () => {
      vi.useFakeTimers({ now: NOW });
      const otherTab = await openOtherTab();
      otherTab.recordRequest({ method: 'GET', status: 200 });
      vi.advanceTimersByTime(FLUSH_DELAY);
      const otherKey = storedKeys().at(0);

      vi.advanceTimersByTime(time.minutes(10));
      recordRequest({ method: 'POST', status: 201 });
      vi.advanceTimersByTime(FLUSH_DELAY);

      expect(otherKey).toBeDefined();
      expect(storedKeys()).toContain(otherKey);
      expect(await current()).toMatchObject({ reads: 0, writes: 1 });
    });

    it("should judge another tab's key by its newest record, not its oldest", async () => {
      vi.useFakeTimers({ now: NOW });
      const otherKey = `${KEY_PREFIX}other-tab`;
      safeLocalStorage.setItem(
        otherKey,
        JSON.stringify([
          {
            at: NOW.getTime() - time.minutes(30),
            write: false,
            limited: false,
          },
          { at: NOW.getTime(), write: false, limited: false },
        ]),
      );

      recordRequest({ method: 'GET', status: 200 });
      vi.advanceTimersByTime(FLUSH_DELAY);

      expect(storedKeys()).toContain(otherKey);
    });

    it('should forget every record, saved or not, and save nothing after a clear', async () => {
      vi.useFakeTimers({ now: NOW });
      const otherTab = await openOtherTab();
      otherTab.recordRequest({ method: 'POST', status: 201 });
      vi.advanceTimersByTime(FLUSH_DELAY);
      recordRequest({ method: 'GET', status: 200 });

      clearRequestLog();
      vi.advanceTimersByTime(FLUSH_DELAY);

      expect(await current()).toMatchObject({ reads: 0, writes: 0 });
      expect(storedKeys()).toEqual([]);
    });
  });

  it('should give the first record after a clear 2 s of its own before it saves', async () => {
    vi.useFakeTimers({ now: NOW });
    const otherTab = await openOtherTab();
    recordRequest({ method: 'GET', status: 200 });
    vi.advanceTimersByTime(FLUSH_DELAY / 2);

    clearRequestLog();
    recordRequest({ method: 'POST', status: 201 });
    vi.advanceTimersByTime(FLUSH_DELAY / 2);
    const halfway = await firstValueFrom(otherTab.requestStats);
    vi.advanceTimersByTime(FLUSH_DELAY / 2);

    expect(halfway).toMatchObject({ reads: 0, writes: 0 });
    expect(await firstValueFrom(otherTab.requestStats))
      .toMatchObject({ reads: 0, writes: 1 });
  });

  it('should not emit for a storage change under another key', async () => {
    const seen = collectStates(requestStats);

    safeLocalStorage.setItem('trakt-marker:watched', '1');
    announce('trakt-marker:watched');
    await waitNegativeClaim();

    expect(seen).toHaveLength(1);
  });

  it('should read a malformed key as no records', async () => {
    safeLocalStorage.setItem(`${KEY_PREFIX}not-json`, '{');
    safeLocalStorage.setItem(
      `${KEY_PREFIX}wrong-shape`,
      JSON.stringify([{ at: 'now', write: false, limited: false }]),
    );
    recordRequest({ method: 'GET', status: 200 });

    expect(await current()).toMatchObject({ reads: 1, writes: 0 });
  });

  it('should record nothing and emit no requests on the server', async () => {
    vi.useFakeTimers({ now: NOW });
    const server = await importWithBrowser({
      browser: false,
      load: () => import('./requestLog.ts'),
    });

    server.recordRequest({ method: 'GET', status: 200 });

    expect(await firstValueFrom(server.requestStats))
      .toMatchObject({ reads: 0, writes: 0, limited: 0 });
    expect(vi.getTimerCount()).toBe(0);
  });
});
