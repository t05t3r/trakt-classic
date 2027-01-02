import { episodeStatsQuery } from '#lib/requests/queries/episode/episodeStatsQuery.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { time } from '#lib/utils/timing/time.ts';
import { UNAIRED } from '#mocks/data/media-actions/UNAIRED.ts';
import { SILO_EPISODE_PARAMS } from '#mocks/data/shows/SILO_EPISODE_PARAMS.ts';
import { SILO_SEASON_EPISODE_STATS_URL } from '#mocks/data/shows/SILO_SEASON_EPISODE_STATS_URL.ts';
import { SILO_FIRST_EPISODE } from '#mocks/data/summary/shows/silo/SILO_FIRST_EPISODE.ts';
import { ShowSiloMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { noContent } from '#mocks/noContent.ts';
import { server } from '#mocks/server.ts';
import { countFigures } from '#test/beds/buttons/countFigures.ts';
import { spokenParts } from '#test/beds/buttons/spokenParts.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { toastTexts } from '#test/beds/feedback/toastTexts.ts';
import { glyphClasses } from '#test/beds/menus/glyphClasses.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { ageLoadedData } from '#test/beds/query/ageLoadedData.ts';
import { createTestBedQuery } from '#test/beds/query/createTestBedQuery.ts';
import { waitForSuccess } from '#test/beds/query/waitForSuccess.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { controlViewport } from '#test/beds/viewport/controlViewport.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';
import EpisodeCounts from './EpisodeCounts.svelte';
import type { EpisodeCountsProps } from './EpisodeCountsProps.ts';

const viewport = controlViewport();

const COMMENTS_HREF = '/shows/silo/seasons/1/episodes/1/comments';
const LISTS_HREF = '/shows/silo/seasons/1/episodes/1/lists';

function countsProps(props: Partial<EpisodeCountsProps> = {}): EpisodeCountsProps {
  return { show: ShowSiloMappedMock, episode: SILO_FIRST_EPISODE, ...props };
}

function renderCounts(props: Partial<EpisodeCountsProps> = {}) {
  const { container } = renderComponent(EpisodeCounts, {
    props: countsProps(props),
  });
  const root = assertDefined(container.querySelector<HTMLElement>('.trakt-episode-counts'));

  return { root, enter: () => viewport.enter(root) };
}

// The two plain counts as a screen reader reads them.
const plainNamesOf = (root: HTMLElement) =>
  [...root.querySelectorAll('span.trakt-count-button')].map((button) =>
    spokenParts(button).join(' '),
  );

const listsLink = () => screen.getByRole('link', { name: /lists/i });

const commentsLink = () => screen.getByRole('link', { name: /comments/i });

describe('component: EpisodeCounts', () => {
  it('should show the watchers, the plays, the lists, then the comments', async () => {
    const { root, enter } = renderCounts();
    enter();

    await waitFor(() => expect(countFigures(root)).toEqual(['127.4K', '1.5M', '41.7K', '31']));
    expect(plainNamesOf(root)).toEqual(['127.4K watchers', '1.5M plays']);
    expect(listsLink()).toHaveAccessibleName('41.7K lists');
  });

  it('should mark each count with an outline glyph of its own', () => {
    const { root } = renderCounts();

    expect(glyphClasses(root)).toEqual(
      ['users', 'player-play', 'align-left', 'message-circle'].map((glyph) =>
        expect.stringMatching(new RegExp(`tabler-icon-${glyph}(?!-)`)),
      ),
    );
  });

  it("should link the lists and the comments, to the episode's own pages of them", async () => {
    const { root, enter } = renderCounts();
    enter();
    await waitFor(() => expect(countFigures(root).at(0)).toBe('127.4K'));

    expect(screen.getAllByRole('link')).toHaveLength(2);
    expect(listsLink()).toHaveAttribute('href', LISTS_HREF);
    expect(commentsLink()).toHaveAccessibleName('31 comments');
    expect(commentsLink()).toHaveAttribute('href', COMMENTS_HREF);
  });

  it('should read the stats only once the counts come into view', async () => {
    const { root, enter } = renderCounts();

    const before = await captureRequests(waitNegativeClaim, {
      pathIncludes: '/stats',
    });
    const after = await captureRequests(
      async () => {
        enter();
        await waitFor(() => expect(countFigures(root).at(0)).toBe('127.4K'));
      },
      { pathIncludes: '/stats' },
    );

    expect(before).toEqual([]);
    expect(after).toEqual(['GET /shows/silo/seasons/1/episodes/1/stats']);
  });

  it('should show stats already cached, though stale, before the counts come into view, and send nothing', async () => {
    const { container, rerender, hooks } = renderComponent(EpisodeCounts, {
      props: countsProps({ episode: { ...SILO_FIRST_EPISODE, number: 2 } }),
      factory: () => createTestBedQuery(episodeStatsQuery(SILO_EPISODE_PARAMS)),
    });
    await waitForSuccess(await hooks);
    ageLoadedData(time.hours(1));

    const requests = await captureRequests(
      async () => {
        await rerender(countsProps());
        await waitNegativeClaim();
      },
      { pathIncludes: '/stats' },
    );

    expect(countFigures(container)).toEqual(['127.4K', '1.5M', '41.7K', '31']);
    expect(requests).toEqual([]);
  });

  it('should read and show the stats of an episode that has not aired', async () => {
    const { root, enter } = renderCounts({
      episode: { ...SILO_FIRST_EPISODE, airDate: UNAIRED },
    });

    const requests = await captureRequests(
      async () => {
        enter();
        await waitFor(() => expect(countFigures(root)).toEqual(['127.4K', '1.5M', '41.7K', '31']));
      },
      { pathIncludes: '/stats' },
    );

    expect(requests).toEqual(['GET /shows/silo/seasons/1/episodes/1/stats']);
  });

  it('should leave the counts of the stats blank before and while they load, the comments known at once', async () => {
    const stats = holdRequest({
      method: 'get',
      url: SILO_SEASON_EPISODE_STATS_URL,
    });
    const { root, enter } = renderCounts();

    expect(countFigures(root)).toEqual(['', '', '', '31']);
    enter();
    await stats.requested;

    expect(countFigures(root)).toEqual(['', '', '', '31']);
    expect(plainNamesOf(root)).toEqual(['Watchers', 'Plays']);
    expect(listsLink()).toHaveAccessibleName('Lists');
    expect(commentsLink()).toHaveAccessibleName('31 comments');
  });

  it.each([
    {
      answer: 'fail',
      serve: () => failOnce(SILO_SEASON_EPISODE_STATS_URL),
    },
    {
      answer: 'come with no content',
      serve: () => server.use(http.get(SILO_SEASON_EPISODE_STATS_URL, noContent)),
    },
  ])(
    'should dash the counts of the stats, and not the comments, with no retry and no message, when they $answer',
    async ({ serve }) => {
      serve();
      const { root, enter } = renderCounts();
      enter();

      await waitFor(() => expect(countFigures(root)).toEqual(['–', '–', '–', '31']));
      expect(plainNamesOf(root)).toEqual(['Watchers', 'Plays']);
      expect(listsLink()).toHaveAccessibleName('Lists');
      expect(listsLink()).toHaveAttribute('href', LISTS_HREF);
      expect(screen.queryByRole('button')).toBeNull();
      expect(screen.queryByRole('alert')).toBeNull();
      expect(within(root).queryByRole('status')).toBeNull();
      expect(toastTexts()).toEqual([]);
    },
  );

  it.each([null, undefined])(
    'should dash a comment count of %s and still link it',
    (commentCount) => {
      const { root } = renderCounts({
        episode: { ...SILO_FIRST_EPISODE, commentCount },
      });

      expect(countFigures(root).at(-1)).toBe('–');
      expect(commentsLink()).toHaveAccessibleName('Comments');
      expect(commentsLink()).toHaveAttribute('href', COMMENTS_HREF);
    },
  );

  it('should show no comments as 0 and still link them', () => {
    const { root } = renderCounts({
      episode: { ...SILO_FIRST_EPISODE, commentCount: 0 },
    });

    expect(countFigures(root).at(-1)).toBe('0');
    expect(commentsLink()).toHaveAccessibleName('0 comments');
    expect(commentsLink()).toHaveAttribute('href', COMMENTS_HREF);
  });
});
