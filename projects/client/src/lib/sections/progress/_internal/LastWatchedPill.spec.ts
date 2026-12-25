import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { DEVS_WATCHED_PROGRESS } from '$mocks/data/sync/DEVS_WATCHED_PROGRESS.ts';
import { TEN_HOURS_AFTER_DEVS_WATCH } from '$mocks/data/sync/TEN_HOURS_AFTER_DEVS_WATCH.ts';
import { fixNow } from '$test/beds/date/fixNow.ts';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import LastWatchedPill from './LastWatchedPill.svelte';
import type { LastWatchedPillProps } from './LastWatchedPillProps.ts';

const LAST_EPISODE = assertDefined(DEVS_WATCHED_PROGRESS.lastEpisode);

function renderPill(
  { row = DEVS_WATCHED_PROGRESS, lastWatchedAt = row.lastWatchedAt }: Partial<
    LastWatchedPillProps
  > = {},
) {
  render(LastWatchedPill, { props: { row, lastWatchedAt } });
}

const pill = () => screen.getByRole('link');

describe('component: LastWatchedPill', () => {
  it('should link to the last episode watched, its sxe in bold, with no time when none is known', () => {
    renderPill({ lastWatchedAt: null });

    expect(pill()).toHaveTextContent(/^Last watched 1x05 "Episode 5"$/);
    expect(pill()).toHaveAttribute('href', '/shows/devs/seasons/1/episodes/5');
    expect(pill().querySelector('strong')).toHaveTextContent(/^1x05$/);
  });

  it('should name the episode by its absolute number too, where it has one', () => {
    fixNow(TEN_HOURS_AFTER_DEVS_WATCH);
    renderPill({
      row: {
        ...DEVS_WATCHED_PROGRESS,
        lastEpisode: { ...LAST_EPISODE, numberAbs: 5 },
      },
    });

    expect(pill()).toHaveTextContent(
      /^Last watched 1x05 \(5\) "Episode 5" 10 hours ago$/,
    );
  });

  it('should name an episode with no title by its number alone', () => {
    fixNow(TEN_HOURS_AFTER_DEVS_WATCH);
    renderPill({
      row: {
        ...DEVS_WATCHED_PROGRESS,
        lastEpisode: { ...LAST_EPISODE, title: '' },
      },
    });

    expect(pill()).toHaveTextContent(/^Last watched 1x05 10 hours ago$/);
  });

  it('should tell how long ago it was watched', () => {
    fixNow(TEN_HOURS_AFTER_DEVS_WATCH);
    renderPill();

    expect(pill()).toHaveTextContent(
      /^Last watched 1x05 "Episode 5" 10 hours ago$/,
    );
  });

  it('should draw nothing for a show never played', () => {
    renderPill({ row: { ...DEVS_WATCHED_PROGRESS, completed: 0, plays: 0 } });

    expect(screen.queryByRole('link')).toBeNull();
  });
});
