import * as m from '#lib/features/i18n/messages.ts';
import { toMediaCard } from '#lib/features/media-card/toMediaCard.ts';
import type { MediaListSummary } from '#lib/requests/models/MediaListSummary.ts';
import type { MovieEntry } from '#lib/requests/models/MovieEntry.ts';
import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';
import type { SummaryHead } from './SummaryFrameProps.ts';
import { toCreditsTag } from './toCreditsTag.ts';
import { toExternalLinks } from './toExternalLinks.ts';

type MovieHeadParams = {
  movie: MovieEntry;
  collection?: MediaListSummary | Nil;
};

export function toMovieHead({ movie, collection }: MovieHeadParams): SummaryHead {
  return {
    media: toMediaCard({ type: 'movie', movie }).target,
    pageTitle:
      movie.year == null
        ? movie.title
        : m.page_title_movie({ title: movie.title, year: movie.year }),
    hero: {
      backdrop: movie.cover.url.full,
      title: movie.title,
      year: movie.year,
      certification: movie.certification,
      crumbs: collection
        ? [
            {
              href: UrlBuilder.lists.official(collection.id),
              label: collection.name,
            },
          ]
        : [],
      tag: toCreditsTag(movie.postCredits),
    },
    poster: { src: movie.poster.url.thumb, title: movie.title },
    links: toExternalLinks({ ...movie, type: 'movie' }),
  };
}
