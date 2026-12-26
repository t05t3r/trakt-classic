import type { Title } from '$lib/features/summary/stores/useTitle.ts';
import { type TitlePath, UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import type { SummaryHead } from './SummaryFrameProps.ts';
import { toEpisodeHead } from './toEpisodeHead.ts';
import { toMovieHead } from './toMovieHead.ts';
import { toSeasonHead } from './toSeasonHead.ts';
import { toShowHead } from './toShowHead.ts';

function toHead(title: Title): SummaryHead {
  switch (title.type) {
    case 'movie':
      return toMovieHead({ movie: title.entry, collection: title.collection });
    case 'show':
      return toShowHead({ show: title.entry });
    case 'season': {
      const { slug, season: number } = title.address;
      return toSeasonHead({ slug, number, ...title.entry });
    }
    case 'episode': {
      const { slug, season } = title.address;
      const { src: poster } = title.seasonPoster;
      return toEpisodeHead({ slug, season, poster, ...title.entry });
    }
  }
}

// What a title's pages share of it, and the path of its own page.
export const toTitleHead = (
  title: Title,
): { head: SummaryHead; href: TitlePath } => ({
  head: toHead(title),
  href: UrlBuilder.title(title.address),
});
