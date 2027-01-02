import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import type { QuickActionsTarget } from '#lib/features/media-actions/components/QuickActionsProps.ts';
import type { ProgressCount } from '#lib/utils/media/isProgressComplete.ts';
import { COMPLETE_PROGRESS } from '#mocks/data/comments/COMPLETE_PROGRESS.ts';
import { HERETIC_ACTIONS_TARGET } from '#mocks/data/media-actions/HERETIC_ACTIONS_TARGET.ts';
import { SILO_ACTIONS_TARGET } from '#mocks/data/media-actions/SILO_ACTIONS_TARGET.ts';
import { SILO_EPISODE_ACTIONS_TARGET } from '#mocks/data/media-actions/SILO_EPISODE_ACTIONS_TARGET.ts';
import { SILO_SEASON_ACTIONS_TARGET } from '#mocks/data/media-actions/SILO_SEASON_ACTIONS_TARGET.ts';
import { HERETIC_ADDRESS } from '#mocks/data/movies/HERETIC_ADDRESS.ts';
import { USER_SETTINGS_URL } from '#mocks/data/users/USER_SETTINGS_URL.ts';
import { VIEWER_ID } from '#mocks/data/users/VIEWER_ID.ts';
import { WATCHED_MOVIES_URL } from '#mocks/data/users/WATCHED_MOVIES_URL.ts';
import { HideCommentSpoilersUserSettingsResponseMock } from '#mocks/data/users/response/HideCommentSpoilersUserSettingsResponseMock.ts';
import { PausedCommentingUserSettingsResponseMock } from '#mocks/data/users/response/PausedCommentingUserSettingsResponseMock.ts';
import { server } from '#mocks/server.ts';
import { serveUserSettings } from '#test/beds/auth/serveUserSettings.ts';
import { serveMoviePlays } from '#test/beds/media-actions/serveMoviePlays.ts';
import { useWaitForLateRequests } from '#test/beds/query/useWaitForLateRequests.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { FAILED_STATUS } from '#test/beds/status/FAILED_STATUS.ts';
import { collectStates } from '#test/beds/store/collectStates.ts';
import { readKnown } from '#test/beds/store/readKnown.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { waitFor } from '@testing-library/svelte';
import { http, HttpResponse } from 'msw';
import { tick } from 'svelte';
import { fromStore, writable } from 'svelte/store';
import { describe, expect, it } from 'vitest';
import { useCommentFacts } from './useCommentFacts.ts';

type Progress = SectionStatus<ProgressCount> | undefined;

async function renderFacts(media: QuickActionsTarget, progress?: Progress) {
  const { facts, waitForLateRequests } = await renderStore(() => ({
    facts: useCommentFacts({
      title: () => HERETIC_ADDRESS,
      media: () => media,
      progress: () => progress,
    }),
    waitForLateRequests: useWaitForLateRequests(),
  }));

  return { facts, states: collectStates(facts), waitForLateRequests };
}

describe('store: useCommentFacts', () => {
  it.each([
    {
      name: 'a watched movie',
      media: HERETIC_ACTIONS_TARGET,
      airedEpisodes: undefined,
    },
    {
      name: 'a watched episode',
      media: SILO_EPISODE_ACTIONS_TARGET,
      airedEpisodes: undefined,
    },
  ])(
    'should read $name as watched, with no aired episodes',
    async ({ media, airedEpisodes }) => {
      const { states } = await renderFacts(media);

      await waitFor(() =>
        expect(states.at(-1)).toEqual({
          title: HERETIC_ADDRESS,
          viewerId: VIEWER_ID,
          commentingBlocked: false,
          airedEpisodes,
          isWatched: true,
          hidesSpoilers: false,
        })
      );
    },
  );

  it('should read a movie with no play as not watched', async () => {
    serveMoviePlays([]);
    const { states, waitForLateRequests } = await renderFacts(
      HERETIC_ACTIONS_TARGET,
    );

    await waitForLateRequests();

    expect(states.at(-1)).toMatchObject({ isWatched: false });
    expect(states).not.toContainEqual(
      expect.objectContaining({ isWatched: true }),
    );
  });

  it.each([
    {
      name: 'show',
      media: SILO_ACTIONS_TARGET,
      aired: SILO_ACTIONS_TARGET.episode.count,
    },
    {
      name: 'season',
      media: SILO_SEASON_ACTIONS_TARGET,
      aired: SILO_SEASON_ACTIONS_TARGET.episodes.aired,
    },
  ])(
    "should give a $name's aired episodes, and read it watched once its progress is complete",
    async ({ media, aired }) => {
      const progress = fromStore(writable<Progress>(undefined));
      const facts = await renderStore(() =>
        useCommentFacts({
          title: () => HERETIC_ADDRESS,
          media: () => media,
          progress: () => progress.current,
        })
      );
      const before = await readKnown(facts);

      progress.current = COMPLETE_PROGRESS;
      await tick();

      expect(before).toEqual({
        title: HERETIC_ADDRESS,
        viewerId: VIEWER_ID,
        commentingBlocked: false,
        airedEpisodes: aired,
        isWatched: false,
        hidesSpoilers: false,
      });
      expect(await readKnown(facts)).toEqual({ ...before, isWatched: true });
    },
  );

  it.each(
    [
      {
        name: 'show',
        media: SILO_ACTIONS_TARGET,
        refetched: { ...SILO_ACTIONS_TARGET, episode: { count: 21 } },
      },
      {
        name: 'season',
        media: SILO_SEASON_ACTIONS_TARGET,
        refetched: {
          ...SILO_SEASON_ACTIONS_TARGET,
          episodes: { count: 22, aired: 21 },
        },
      },
    ] satisfies ReadonlyArray<
      { name: string; media: QuickActionsTarget; refetched: QuickActionsTarget }
    >,
  )(
    'should follow the aired episodes of a $name as they change',
    async ({ media, refetched }) => {
      const live = fromStore(writable<QuickActionsTarget>(media));
      const facts = await renderStore(() =>
        useCommentFacts({
          title: () => HERETIC_ADDRESS,
          media: () => live.current,
          progress: () => undefined,
        })
      );
      const before = await readKnown(facts);

      live.current = refetched;
      await tick();

      expect(await readKnown(facts)).toEqual({ ...before, airedEpisodes: 21 });
    },
  );

  it.each(
    [
      {
        name: 'incomplete',
        progress: { kind: 'ready', data: { completed: 11, total: 17 } },
      },
      { name: 'empty', progress: { kind: 'empty' } },
      { name: 'loading', progress: { kind: 'loading' } },
      { name: 'failed', progress: FAILED_STATUS },
    ] satisfies ReadonlyArray<{ name: string; progress: Progress }>,
  )(
    'should read a show as not watched while its progress is $name',
    async ({ progress }) => {
      const { facts } = await renderFacts(SILO_ACTIONS_TARGET, progress);

      expect(await readKnown(facts)).toMatchObject({ isWatched: false });
    },
  );

  it('should tell that the viewer hides comment spoilers', async () => {
    serveUserSettings(HideCommentSpoilersUserSettingsResponseMock);
    const { facts } = await renderFacts(SILO_ACTIONS_TARGET);

    expect(await readKnown(facts)).toMatchObject({ hidesSpoilers: true });
  });

  it('should give the reason once Trakt has paused commenting for the viewer', async () => {
    serveUserSettings(PausedCommentingUserSettingsResponseMock);
    const { facts } = await renderFacts(SILO_ACTIONS_TARGET);

    expect(await readKnown(facts)).toMatchObject({
      viewerId: VIEWER_ID,
      commentingBlocked: 'Trakt has paused commenting on your account.',
    });
  });

  it('should know neither the viewer nor whether they may comment once the settings have failed', async () => {
    server.use(
      http.get(
        USER_SETTINGS_URL,
        () => new HttpResponse(null, { status: 500 }),
      ),
    );
    const { facts } = await renderFacts(SILO_ACTIONS_TARGET);

    expect(await readKnown(facts)).toMatchObject({
      title: HERETIC_ADDRESS,
      viewerId: undefined,
      commentingBlocked: true,
    });
  });

  it("should give nothing until the viewer's setting is known", async () => {
    const settings = holdRequest({ method: 'get', url: USER_SETTINGS_URL });
    const { facts, states } = await renderFacts(
      SILO_ACTIONS_TARGET,
      COMPLETE_PROGRESS,
    );
    await settings.requested;
    const whileHeld = [...states];

    settings.release();

    expect(whileHeld).toEqual([undefined]);
    expect(await readKnown(facts)).toMatchObject({ isWatched: true });
  });

  it('should give a movie not watched until the history is known', async () => {
    const history = holdRequest({ method: 'get', url: WATCHED_MOVIES_URL });
    const { facts, states } = await renderFacts(HERETIC_ACTIONS_TARGET);
    await history.requested;

    expect(await readKnown(facts)).toMatchObject({ isWatched: false });

    history.release();
    await waitFor(() =>
      expect(states.at(-1)).toMatchObject({ isWatched: true })
    );
  });
});
