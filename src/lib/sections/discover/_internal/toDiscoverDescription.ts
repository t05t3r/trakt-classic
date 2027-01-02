import * as m from '#lib/features/i18n/messages.ts';
import type { DiscoverView } from '#lib/requests/models/DiscoverPeriod.ts';
import type { MediaType } from '#lib/requests/models/MediaType.ts';
import type { PageMeta } from '#lib/requests/models/Paginatable.ts';
import { toPaginatedMeta } from '#lib/requests/models/toPaginatedMeta.ts';
import { toGroupedNumber } from '#lib/utils/formatting/number/toGroupedNumber.ts';
import { PERIOD_PHRASES } from './PERIOD_PHRASES.ts';
import type { PeriodPhraseParams } from './PeriodPhraseParams.ts';

type CountParams = { watchers: string; count: string };

type TypeLines = Readonly<{
  countLine: (params: CountParams) => string;
  popular: () => string;
  anticipated: () => string;
  watched: (params: PeriodPhraseParams) => string;
  favorited: (params: PeriodPhraseParams) => string;
}>;

const TYPE_LINES: Readonly<Record<MediaType, TypeLines>> = {
  show: {
    countLine: m.text_trending_count_line_shows,
    popular: m.text_popular_description_shows,
    anticipated: m.text_anticipated_description_shows,
    watched: m.text_watched_description_shows,
    favorited: m.text_favorited_description_shows,
  },
  movie: {
    countLine: m.text_trending_count_line_movies,
    popular: m.text_popular_description_movies,
    anticipated: m.text_anticipated_description_movies,
    watched: m.text_watched_description_movies,
    favorited: m.text_favorited_description_movies,
  },
};

function toTrendingLine(lines: TypeLines, meta: PageMeta | undefined): string {
  const { trendingUserCount, itemCount } = toPaginatedMeta(meta) ?? {};
  if (trendingUserCount === undefined || itemCount === undefined) {
    return m.text_trending_description();
  }

  return lines.countLine({
    watchers: toGroupedNumber(trendingUserCount),
    count: toGroupedNumber(itemCount),
  });
}

export function toDiscoverDescription({
  view,
  meta,
}: {
  view: DiscoverView;
  meta?: PageMeta;
}): string {
  const lines = TYPE_LINES[view.type];

  switch (view.kind) {
    case 'trending':
      return toTrendingLine(lines, meta);
    case 'popular':
      return lines.popular();
    case 'anticipated':
      return lines.anticipated();
    case 'recommendations':
      return m.text_recommendations_description();
    case 'watched':
      return lines.watched({ period: PERIOD_PHRASES[view.period]() });
    case 'favorited':
      return lines.favorited({ period: PERIOD_PHRASES[view.period]() });
    case 'boxoffice':
      return m.text_box_office_description();
  }
}
