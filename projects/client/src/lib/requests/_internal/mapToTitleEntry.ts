import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import type {
  EpisodeResponse,
  MovieResponse,
  SeasonsResponse,
  ShowResponse,
} from '@trakt/api';
import type { TargetMediaType } from '../models/TargetMediaType.ts';
import type { TitleEntry } from '../models/TitleEntry.ts';
import { mapToEpisodeEntry } from './mapToEpisodeEntry.ts';
import { mapToMovieEntry } from './mapToMovieEntry.ts';
import { mapToSeason } from './mapToSeason.ts';
import { mapToShowEntry } from './mapToShowEntry.ts';

type TitleResponse = {
  type: TargetMediaType;
  movie?: MovieResponse | Nil;
  show?: ShowResponse | Nil;
  season?: SeasonsResponse[number] | Nil;
  episode?: EpisodeResponse | Nil;
};

export function mapToTitleEntry(
  { type, movie, show, season, episode }: TitleResponse,
): TitleEntry {
  const toShow = () =>
    mapToShowEntry(assertDefined(show, `Expected show in ${type} response`));

  switch (type) {
    case 'movie':
      return {
        type,
        entry: mapToMovieEntry(
          assertDefined(movie, 'Expected movie in movie response'),
        ),
      };
    case 'show':
      return { type, entry: toShow() };
    case 'season':
      return {
        type,
        entry: {
          season: mapToSeason(
            assertDefined(season, 'Expected season in season response'),
          ),
          show: toShow(),
        },
      };
    case 'episode':
      return {
        type,
        entry: {
          episode: mapToEpisodeEntry(
            assertDefined(episode, 'Expected episode in episode response'),
          ),
          show: toShow(),
        },
      };
  }
}
