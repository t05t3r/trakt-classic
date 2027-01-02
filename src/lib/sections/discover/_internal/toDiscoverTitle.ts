import * as m from '$lib/features/i18n/messages.ts';
import type { DiscoverView } from '$lib/requests/models/DiscoverPeriod.ts';
import type { MediaType } from '$lib/requests/models/MediaType.ts';
import { PERIOD_PHRASES } from './PERIOD_PHRASES.ts';
import type { PeriodPhraseParams } from './PeriodPhraseParams.ts';

type TypeTitles = Readonly<{
  trending: () => string;
  popular: () => string;
  anticipated: () => string;
  recommendations: () => string;
  watched: (params: PeriodPhraseParams) => string;
  favorited: (params: PeriodPhraseParams) => string;
}>;

const TYPE_TITLES: Readonly<Record<MediaType, TypeTitles>> = {
  show: {
    trending: m.page_title_trending_shows,
    popular: m.page_title_popular_shows,
    anticipated: m.page_title_anticipated_shows,
    recommendations: m.page_title_recommendations_shows,
    watched: m.page_title_watched_shows,
    favorited: m.page_title_favorited_shows,
  },
  movie: {
    trending: m.page_title_trending_movies,
    popular: m.page_title_popular_movies,
    anticipated: m.page_title_anticipated_movies,
    recommendations: m.page_title_recommendations_movies,
    watched: m.page_title_watched_movies,
    favorited: m.page_title_favorited_movies,
  },
};

export function toDiscoverTitle(view: DiscoverView): string {
  const titles = TYPE_TITLES[view.type];

  switch (view.kind) {
    case 'trending':
      return titles.trending();
    case 'popular':
      return titles.popular();
    case 'anticipated':
      return titles.anticipated();
    case 'recommendations':
      return titles.recommendations();
    case 'watched':
      return titles.watched({ period: PERIOD_PHRASES[view.period]() });
    case 'favorited':
      return titles.favorited({ period: PERIOD_PHRASES[view.period]() });
    case 'boxoffice':
      return m.page_title_box_office();
  }
}
