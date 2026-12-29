import { recordRequest } from '$lib/features/request-stats/requestLog.ts';
import { time } from '$lib/utils/timing/time.ts';
import { fixNow } from '$test/beds/date/fixNow.ts';
import { skippedHeadings } from '$test/beds/dom/skippedHeadings.ts';
import { countStat } from '$test/beds/stats/countStat.ts';
import { render, screen, within } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import RequestStatsPage from './RequestStatsPage.svelte';

const NOW = new Date('2026-01-01T14:32:30Z');

// Two reads at 14:27, one 429 write at 14:31 and one read now.
function recordWindow() {
  const standAt = fixNow(NOW);
  standAt(-time.minutes(5));
  recordRequest({ method: 'GET', status: 200 });
  recordRequest({ method: 'GET', status: 200 });
  standAt(-time.minutes(1));
  recordRequest({ method: 'POST', status: 429 });
  standAt(0);
  recordRequest({ method: 'GET', status: 200 });
}

const minuteTable = () => screen.getByRole('table', { name: 'Per minute' });

const rowTexts = () =>
  within(minuteTable()).getAllByRole('row').map((row) =>
    Array.from(row.querySelectorAll('th, td'), (cell) => cell.textContent)
      .slice(0, 4)
  );

const bars = () =>
  Array.from(
    minuteTable().querySelectorAll<HTMLElement>('.minute-bar'),
    (bar) => bar.style.getPropertyValue('--share'),
  );

describe('component: RequestStatsPage', () => {
  it('should name the page in the document title', () => {
    render(RequestStatsPage);

    expect(document.title).toBe('Requests · Trakt Classic');
  });

  it('should head the page Requests, above its two sections, with no heading level skipped', () => {
    render(RequestStatsPage);

    expect(screen.getByRole('heading', { level: 1 }))
      .toHaveAccessibleName('Requests');
    expect(
      screen.getAllByRole('heading', { level: 2 }).map((heading) =>
        heading.textContent?.trim()
      ),
    ).toEqual(['Requests to Trakt', 'Per minute']);
    expect(skippedHeadings()).toEqual([]);
  });

  it('should head the totals with the window and every request in it', () => {
    recordWindow();
    render(RequestStatsPage);

    expect(screen.getByRole('heading', { name: 'Requests to Trakt' }))
      .toBeInTheDocument();
    expect(screen.getByText('This browser, last 10 minutes: 4 requests'))
      .toBeInTheDocument();
  });

  it('should total the reads, writes and rate limited answers, each word fitting its count', () => {
    recordWindow();
    render(RequestStatsPage);

    expect(countStat('reads')).toHaveTextContent(/^3 reads$/);
    expect(countStat('write')).toHaveTextContent(/^1 write$/);
    expect(countStat('rate limited')).toHaveTextContent(/^1 rate limited$/);
  });

  it('should list the ten minutes, newest last, with their reads, writes and rate limited answers', () => {
    recordWindow();
    render(RequestStatsPage);

    expect(screen.getByText('Newest last')).toBeInTheDocument();
    expect(rowTexts()).toEqual([
      ['Minute', 'Reads', 'Writes', 'Limited'],
      ['14:23', '0', '0', '0'],
      ['14:24', '0', '0', '0'],
      ['14:25', '0', '0', '0'],
      ['14:26', '0', '0', '0'],
      ['14:27', '2', '0', '0'],
      ['14:28', '0', '0', '0'],
      ['14:29', '0', '0', '0'],
      ['14:30', '0', '0', '0'],
      ['14:31', '0', '1', '1'],
      ['14:32', '1', '0', '0'],
    ]);
  });

  it("should size each minute's bar against the busiest minute's requests", () => {
    recordWindow();
    render(RequestStatsPage);

    expect(bars()).toEqual([
      '0%',
      '0%',
      '0%',
      '0%',
      '100%',
      '0%',
      '0%',
      '0%',
      '50%',
      '50%',
    ]);
  });

  it('should draw no bar while no minute has a request', () => {
    fixNow(NOW);
    render(RequestStatsPage);

    expect(bars()).toEqual(Array(10).fill('0%'));
  });

  it('should mute the zeros, so the minutes with requests stand out', () => {
    recordWindow();
    render(RequestStatsPage);

    const row = within(minuteTable()).getByRole('row', { name: /^14:27 / });
    const [reads, writes, limited] = within(row).getAllByRole('cell');
    expect(reads).not.toHaveClass('is-zero');
    expect(writes).toHaveClass('is-zero');
    expect(limited).toHaveClass('is-zero');
  });

  it('should count a request sent while it is open', async () => {
    recordWindow();
    render(RequestStatsPage);

    recordRequest({ method: 'DELETE', status: 204 });

    expect(await screen.findByText('This browser, last 10 minutes: 5 requests'))
      .toBeInTheDocument();
    expect(countStat('writes')).toHaveTextContent(/^2 writes$/);
  });
});
