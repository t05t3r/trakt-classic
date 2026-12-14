import type { MediaFanartCardProps } from '$lib/features/media-card/components/MediaFanartCardProps.ts';
import { toFavoritedInput } from '$lib/features/media-card/toFavoritedInput.ts';
import {
  type MediaCard,
  toMediaCard,
} from '$lib/features/media-card/toMediaCard.ts';
import { toMediaFanart } from '$lib/features/media-card/toMediaFanart.ts';
import type { MovieEntry } from '$lib/requests/models/MovieEntry.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import type { BoxOfficeMovie } from '$lib/requests/queries/movies/movieBoxOfficeQuery.ts';
import type { AnticipatedMovie } from '$lib/requests/queries/movies/movieAnticipatedQuery.ts';
import type { FavoritedMovie } from '$lib/requests/queries/movies/movieFavoritedQuery.ts';
import type { TrendingMovie } from '$lib/requests/queries/movies/movieTrendingQuery.ts';
import type { WatchedMovie } from '$lib/requests/queries/movies/movieWatchedQuery.ts';
import type { AnticipatedShow } from '$lib/requests/queries/shows/showAnticipatedQuery.ts';
import type { FavoritedShow } from '$lib/requests/queries/shows/showFavoritedQuery.ts';
import type { TrendingShow } from '$lib/requests/queries/shows/showTrendingQuery.ts';
import type { WatchedShow } from '$lib/requests/queries/shows/showWatchedQuery.ts';

export type DiscoverCardInput =
  | { kind: 'trending'; entry: TrendingMovie | TrendingShow }
  | { kind: 'popular'; entry: MovieEntry | ShowEntry }
  | { kind: 'recommendations'; entry: MovieEntry | ShowEntry }
  | { kind: 'anticipated'; entry: AnticipatedMovie | AnticipatedShow }
  | { kind: 'watched'; entry: WatchedMovie | WatchedShow }
  | { kind: 'favorited'; entry: FavoritedMovie | FavoritedShow }
  | { kind: 'boxoffice'; entry: BoxOfficeMovie };

export type DiscoverCaption =
  | { kind: 'watchers'; count: number; plays?: number }
  | { kind: 'favorited'; count: number }
  // US dollars.
  | { kind: 'revenue'; amount: number }
  // A movie's release day at local midnight, or a show's first air time.
  | { kind: 'lists'; count: number; releasedAt: Date };

export type DiscoverCardData = MediaCard<'movie' | 'show'> & {
  fanart: MediaFanartCardProps['fanart'];
  caption?: DiscoverCaption;
};

function toCaption(input: DiscoverCardInput): DiscoverCaption | undefined {
  switch (input.kind) {
    case 'trending':
      return { kind: 'watchers', count: input.entry.watchers };
    case 'anticipated':
      return {
        kind: 'lists',
        count: input.entry.score,
        releasedAt: input.entry.releaseDate,
      };
    case 'watched':
      return {
        kind: 'watchers',
        count: input.entry.watchers,
        plays: input.entry.plays,
      };
    case 'favorited':
      return { kind: 'favorited', count: input.entry.userCount };
    case 'boxoffice':
      return input.entry.revenue === undefined
        ? undefined
        : { kind: 'revenue', amount: input.entry.revenue };
    case 'popular':
    case 'recommendations':
      return undefined;
  }
}

export function toDiscoverCard(input: DiscoverCardInput): DiscoverCardData {
  const { entry } = input;

  return {
    ...toMediaCard(toFavoritedInput({ item: entry })),
    fanart: toMediaFanart(entry),
    caption: toCaption(input),
  };
}
