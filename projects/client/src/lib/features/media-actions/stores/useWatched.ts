import { useToasts } from '$lib/features/action-toast/stores/useToasts.ts';
import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { ConfirmationType } from '$lib/features/confirmation/models/ConfirmationType.ts';
import { useConfirm } from '$lib/features/confirmation/useConfirm.ts';
import * as m from '$lib/features/i18n/messages.ts';
import { useQueryFetcher } from '$lib/features/query/useQueryFetcher.ts';
import type { MarkAsWatchedAt } from '$lib/models/MarkAsWatchedAt.ts';
import type { ExtendedMediaStoreProps } from '$lib/models/MediaStoreProps.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type {
  SeasonProgress,
  ShowProgressDetail,
} from '$lib/requests/models/ShowProgressDetail.ts';
import { showProgressQuery } from '$lib/requests/queries/shows/showProgressQuery.ts';
import {
  type MarkAsWatchedParams,
  markAsWatchedRequest,
} from '$lib/requests/sync/markAsWatchedRequest.ts';
import {
  type RemoveWatchedParams,
  removeWatchedRequest,
} from '$lib/requests/sync/removeWatchedRequest.ts';
import { toMarkAsWatchedPayload } from '$lib/requests/sync/toMarkAsWatchedPayload.ts';
import { seasonLabel } from '$lib/utils/intl/seasonLabel.ts';
import { sum } from '$lib/utils/number/sum.ts';
import {
  BehaviorSubject,
  combineLatest,
  distinctUntilChanged,
  filter,
  firstValueFrom,
  map,
} from 'rxjs';
import { overlapsTarget } from '../_internal/overlapsTarget.ts';
import { pendingOverrides } from '../_internal/pendingOverrides.ts';
import { toWriteErrorMessage } from '../_internal/toWriteErrorMessage.ts';
import {
  type OptimisticWrite,
  useOptimisticWrite,
} from '../_internal/useOptimisticWrite.ts';
import { useWatchedState } from './useWatchedState.ts';

type ArrayOrSingle<T> = T | T[];
type WatchedMedia = { id: number; title: string };
type WatchedShow = WatchedMedia & { slug: string; episode: { count: number } };
type WatchedSeasons = Extract<ExtendedMediaStoreProps, { type: 'season' }> & {
  show: { id: number; title: string; slug: string };
};

export type WatchedStoreProps =
  | { type: 'movie'; media: ArrayOrSingle<WatchedMedia> }
  | {
    type: 'episode';
    media: ArrayOrSingle<WatchedMedia & { season: number; number: number }>;
    show: { id: number; title: string };
  }
  | { type: 'show'; media: ArrayOrSingle<WatchedShow> }
  | WatchedSeasons;

type ShowProgress = { id: number; progress: ShowProgressDetail };

// Episode numbers only, so each takes the add's watched_at.
function toRemainingSeasons(
  { seasons, numbers }: {
    seasons: ReadonlyArray<SeasonProgress>;
    numbers: ReadonlyArray<number> | undefined;
  },
) {
  return seasons
    .filter(({ number }) => numbers?.includes(number) ?? true)
    .map(({ number, episodes }) => ({
      number,
      episodes: episodes
        .filter(({ completed }) => !completed)
        .map((episode) => ({ number: episode.number })),
    }))
    .filter(({ episodes }) => episodes.length > 0);
}

async function whileFlagged<T>(
  flag: BehaviorSubject<boolean>,
  task: () => Promise<T>,
): Promise<T> {
  flag.next(true);
  try {
    return await task();
  } finally {
    flag.next(false);
  }
}

// No query lists the season token; the episode token refetches the shows history and progress.
function toInvalidation({ type }: WatchedStoreProps) {
  return type === 'season'
    ? [
      InvalidateAction.MarkAsWatched('season'),
      InvalidateAction.MarkAsWatched('episode'),
    ]
    : InvalidateAction.MarkAsWatched(type);
}

export function useWatched(props: WatchedStoreProps) {
  const reads = useWatchedState(props);
  const { keys, seasons, hasSpecials, countPlays, isWatchedIn } = reads;
  const targetKeys = keys.map(({ targetKey }) => targetKey);
  // The reader's media carry ids only; the title and the progress read need their names and slugs.
  const media = props.type === 'season' ? [] : [props.media].flat();
  // A season's progress is its show's.
  const progressShows = props.type === 'season'
    ? [props.show]
    : media.flatMap((item) => 'slug' in item ? [item] : []);
  const title = props.type === 'season'
    ? seasons.map(({ number }) => seasonLabel(number, props.show.title))
      .join(', ')
    : media.map((item) => item.title).join(', ');
  const invalidation = toInvalidation(props);

  const { history } = useUser();
  const { confirmAsync } = useConfirm();
  const { fetch } = useQueryFetcher();
  const { run } = useOptimisticWrite();
  const { notify } = useToasts();
  const isReadingProgress = new BehaviorSubject(false);
  // Apart from the Target's overrides: a Play's write flips no Target, and only this card goes pending.
  const isRemovingPlay = new BehaviorSubject(false);
  const isUpdating = combineLatest([
    reads.isUpdating,
    isReadingProgress,
    isRemovingPlay,
  ]).pipe(
    map(($updating) => $updating.some(Boolean)),
    distinctUntilChanged(),
  );

  const fetchProgress = async (): Promise<
    ReadonlyArray<ShowProgress> | null
  > => {
    try {
      const entries = await Promise.all(
        progressShows.map(async ({ id, slug }) => ({
          id,
          // The history counts a hidden season's episodes, so the progress lists them too.
          progress: await fetch(showProgressQuery({ slug, hidden: true })),
        })),
      );
      const known = entries.flatMap(({ id, progress }) =>
        progress ? [{ id, progress }] : []
      );

      return known.length === entries.length ? known : null;
    } catch {
      return null;
    }
  };

  const countEpisodesToMark = async (): Promise<number | null> => {
    const entries = await fetchProgress();
    if (!entries) return null;

    // Trakt's show-level add plays every aired episode, already-watched ones included.
    return sum(entries.map(({ progress }) => progress.total));
  };

  const notifyFailed = () => {
    const message = toWriteErrorMessage('failed');
    if (message) notify(message);
  };

  const notifyHistoryChanged = () =>
    notify(m.error_text_write_history_changed());

  // The override clears once the history reads every refetched page settled, or not known after a failure.
  const isPending = () => firstValueFrom(reads.isUpdating);

  // Without a known history a Target may read unwatched while watched; an add posts another play.
  const isHistoryKnown = async () => await firstValueFrom(history) !== null;

  const markAsWatched = (body: MarkAsWatchedParams['body']) =>
    run({
      keys,
      value: true,
      task: (params) => markAsWatchedRequest({ body, ...params }),
      invalidation,
      supersede: false,
    });

  const addMedia = async (watchedAt: MarkAsWatchedAt) => {
    if (await isPending()) return;
    if (!await isHistoryKnown()) return;

    await markAsWatched(toMarkAsWatchedPayload(props, watchedAt));
  };

  const readShowCount = async (): Promise<number | null> => {
    if (await isPending()) return null;
    if (!await isHistoryKnown()) return null;

    const count = await countEpisodesToMark();
    if (count === null) notifyFailed();
    return count;
  };

  // Spans the count read only; while the confirmation is open, a second add's dialog is refused.
  const readShowCountOnce = async (): Promise<number | null> => {
    // Set before the first await, so a second click during the count read starts nothing.
    if (isReadingProgress.value) return null;

    return await whileFlagged(isReadingProgress, readShowCount);
  };

  const confirmMarkAsWatched = async (
    { count, watchedAt }: { count: number; watchedAt: MarkAsWatchedAt },
  ) => {
    const isConfirmed = await confirmAsync({
      type: ConfirmationType.MarkShowWatched,
      title,
      count,
    });
    if (!isConfirmed) return;

    await markAsWatched(toMarkAsWatchedPayload(props, watchedAt));
  };

  const addShow = async (watchedAt: MarkAsWatchedAt) => {
    const count = await readShowCountOnce();
    if (count === null || count === 0) return;

    await confirmMarkAsWatched({ count, watchedAt });
  };

  const addSeason = async (watchedAt: MarkAsWatchedAt) => {
    const count = sum(seasons.map(({ episodes }) => episodes.aired));
    if (count === 0) return;
    if (await isPending()) return;
    if (!await isHistoryKnown()) return;

    await confirmMarkAsWatched({ count, watchedAt });
  };

  const add = async (watchedAt: MarkAsWatchedAt = 'now') => {
    if (keys.length === 0) return;

    switch (props.type) {
      case 'show':
        return await addShow(watchedAt);
      case 'season':
        return await addSeason(watchedAt);
      default:
        return await addMedia(watchedAt);
    }
  };

  const postRemoval = (
    { overrideKeys, body }: {
      overrideKeys: OptimisticWrite['keys'];
      body: RemoveWatchedParams['body'];
    },
  ) =>
    run({
      keys: overrideKeys,
      value: false,
      task: (params) => removeWatchedRequest({ body, ...params }),
      invalidation,
      supersede: false,
    });

  // A pending write may add plays the count does not show yet, an episode's to its show.
  const isOverlappingWritePending = () =>
    pendingOverrides.inFlightOf('watched').some(({ targetKey }) =>
      overlapsTarget({ targetKeys, pendingKey: targetKey })
    );

  // Another Target's re-read reads not known until it lands; a failed one leaves it so once its write clears.
  const readSettledHistory = () =>
    firstValueFrom(
      combineLatest([history, pendingOverrides.inFlightOf$('watched')]).pipe(
        filter(([$history, $inFlight]) =>
          $history !== null || $inFlight.length === 0
        ),
        map(([$history]) => $history),
      ),
    );

  const removeAll = async (count: number) => {
    if (isOverlappingWritePending()) return notifyHistoryChanged();
    // The confirmed count must still hold, or the remove deletes plays the user never saw.
    const $confirmedHistory = await readSettledHistory();
    if ($confirmedHistory === null) return notifyHistoryChanged();
    if (countPlays($confirmedHistory) !== count) return notifyHistoryChanged();
    // Read right before run, with no await between, so no write starts in the gap.
    if (isOverlappingWritePending()) return notifyHistoryChanged();

    await postRemoval({
      overrideKeys: keys,
      body: toMarkAsWatchedPayload(props),
    });
  };

  // Without a known history there is no play count to confirm.
  const readRemovableHistory = async (): Promise<UserHistory | null> => {
    if (keys.length === 0) return null;
    if (await isPending()) return null;

    return await firstValueFrom(history);
  };

  const confirmRemoveAll = async (count: number) => {
    const isConfirmed = await confirmAsync({
      type: ConfirmationType.RemoveFromHistory,
      title,
      count,
    });
    if (!isConfirmed) return;

    await removeAll(count);
  };

  // Removes every Play on the alternate answer, so the caller acts on the main one alone.
  const confirmOrRemoveAll = async (
    { type, count }: {
      type:
        | typeof ConfirmationType.WatchRemaining
        | typeof ConfirmationType.RemovePlay;
      count: number;
    },
  ) => {
    const answer = await confirmAsync({ type, title });
    if (answer !== 'alternate') return answer;

    await removeAll(count);
    return false;
  };

  // A replay never fills a season, since its history counts each episode once.
  const isPartlyWatched = ($history: UserHistory) => {
    if (props.type !== 'show' && props.type !== 'season') return false;
    // The progress read leaves specials out, so season 0 has no episodes to add.
    if (hasSpecials) return false;

    return !isWatchedIn($history);
  };

  const toRemainingShows = (entries: ReadonlyArray<ShowProgress>) => {
    const numbers = props.type === 'season'
      ? seasons.map(({ number }) => number)
      : undefined;

    return entries
      .map(({ id, progress }) => ({
        id,
        seasons: toRemainingSeasons({ seasons: progress.seasons, numbers }),
      }))
      .filter((show) => show.seasons.length > 0);
  };

  const isAnyWritePending = () =>
    pendingOverrides.inFlightOf('watched').length > 0;

  const watchRemaining = async () => {
    if (isAnyWritePending()) return notifyHistoryChanged();

    const entries = await fetchProgress();
    if (!entries) return notifyFailed();

    // Nothing left to add: the history read it partly watched while the progress reads it complete.
    const shows = toRemainingShows(entries);
    if (shows.length === 0) return notifyHistoryChanged();
    // An add may have started during the read; checked with no await before run.
    if (isAnyWritePending()) return notifyHistoryChanged();

    await markAsWatched(
      toMarkAsWatchedPayload({ type: 'show', media: shows }, 'now'),
    );
  };

  const removeOrWatchRemaining = async () => {
    // Up from the progress read until the post settles, so a second click starts nothing.
    if (isReadingProgress.value) return;

    const $history = await readRemovableHistory();
    if ($history === null) return;
    const count = countPlays($history);
    // A filled button with no Play to remove: the history moved since it filled.
    if (count === 0) return notifyHistoryChanged();
    // The count's own read, so a refetch since it cannot turn the prompt into the count dialog.
    if (!isPartlyWatched($history)) return await confirmRemoveAll(count);

    const isConfirmed = await confirmOrRemoveAll({
      type: ConfirmationType.WatchRemaining,
      count,
    });
    if (!isConfirmed) return;

    await whileFlagged(isReadingProgress, watchRemaining);
  };

  const removePlay = async (historyId: number) => {
    // A second removal would clear the flag while the first's post is in flight.
    if (isRemovingPlay.value) return;

    // A Play proves itself, so a history holding no plays only means it lags.
    const $history = await readRemovableHistory();
    if ($history === null) return;

    const isConfirmed = await confirmOrRemoveAll({
      type: ConfirmationType.RemovePlay,
      count: countPlays($history),
    });
    if (!isConfirmed) return;

    await whileFlagged(isRemovingPlay, () =>
      postRemoval({
        overrideKeys: [{ action: 'watched', targetKey: `play:${historyId}` }],
        body: { ids: [historyId] },
      }));
  };

  return {
    isWatched: reads.isWatched,
    isWatchedKnown: reads.isWatchedKnown,
    // Unlike `isUpdating`, it ignores a show's episode count read.
    pendingWatched: reads.pendingWatched,
    plays: reads.plays,
    watchedEpisodes: reads.watchedEpisodes,
    lastWatchedAt: reads.lastWatchedAt,
    hasPlay: reads.hasPlay,
    hasPlayHeld: reads.hasPlayHeld,
    hasShowPlay: reads.hasShowPlay,
    isUpdating,
    add,
    removeOrWatchRemaining,
    removePlay,
  };
}
